// import { EditorState, RangeSetBuilder } from "@codemirror/state"
// import { EditorView, keymap, Decoration } from "@codemirror/view"
// import { defaultKeymap } from "@codemirror/commands"
// import { basicSetup} from "codemirror"
// import { EditorState, RangeSetBuilder, StateField, StateEffect } from "https://esm.sh/@codemirror/state"
// import { EditorView, keymap, Decoration } from "https://esm.sh/@codemirror/view"
// import { defaultKeymap } from "https://esm.sh/@codemirror/commands"
// import { basicSetup } from "https://esm.sh/codemirror"
// import { insertTab } from "https://esm.sh/@codemirror/commands"
import { EditorState, RangeSetBuilder, StateField, StateEffect } from "@codemirror/state"
import { EditorView, keymap, Decoration } from "@codemirror/view"
import { defaultKeymap, insertTab } from "@codemirror/commands"
import { basicSetup } from "codemirror"

const saved = sessionStorage.getItem('agdaSessionFile');
const ws = new WebSocket(saved ? `ws://${location.host}?resume=${encodeURIComponent(saved)}` : `ws://${location.host}`);

const editor = document.getElementById('editor');
const btn = document.getElementById('sync');
const status = document.getElementById('status');

const GoalHeader = document.getElementById('GoalHeader');
const GoalHave = document.getElementById('GoalHave');
const GoalContext = document.getElementById('goal-context');
const giveButton = document.getElementById('give');
const caseSplitButton = document.getElementById('case-split');
const makeHoleButton = document.getElementById('make-hole');
const refineButton = document.getElementById('refine');
const loadBtn = document.getElementById('load-example') as HTMLButtonElement;

let lastGoal = -1
let showGoalAsIs: bool = true
let goalNormalised: string = ""
let goalAsIs: string = ""
let showingHint = false
let justGaveAction = false

function updateGoalText() {
    if (showGoalAsIs) {
        GoalHeader.textContent = goalAsIs
    } else {
        GoalHeader.textContent = goalNormalised
    }
}


export const setGoalHighlight = StateEffect.define()
export const setErrorHighlight = StateEffect.define()

function makeHoleMark(id) {
    return Decoration.mark({
        class: "agda-hole",
        id  // stored on the decoration spec
    });
}

const errorMark = Decoration.mark({
    class: "agda-error"
})

const atomClass: Record<string, string> = {
    keyword: "agda-kw",
    symbol: "agda-sym",
    datatype: "agda-type",
    function: "agda-fn",
    inductiveconstructor: "agda-ctor",
    bound: "agda-bound",
    primitive: "agda-primitive",
    hole: "agda-hole",  // already styled
}

export const setSyntaxHighlight = StateEffect.define<{ from: number, to: number, cls: string }[]>()

// accumulate highlights between typechecks
let pendingHighlights: { from: number, to: number, cls: string }[] = []

const holeField = StateField.define({

    create() {
        // const builder = new RangeSetBuilder()
        // for (const goal of [{ from: 1, to: 5 }, { from: 8, to: 20 }]) {
        //     builder.add(
        //         goal.from,
        //         goal.to,
        //         holeMark
        //     )
        // }
        // return builder.finish()
        return Decoration.none
    },

    update(decorations, tr) {

        // move decorations along with edits
        decorations = decorations.map(tr.changes)

        for (const effect of tr.effects) {
            if (effect.is(setGoalHighlight)) {
                const builder = new RangeSetBuilder()
                for (const { id, from, to } of effect.value) {
                    builder.add(
                        from,
                        to,
                        makeHoleMark(id)
                    )
                }
                return builder.finish()
            }
        }

        return decorations
    },

    provide: f =>
        EditorView.decorations.from(f)
})

const errorField = StateField.define({
    create() { return Decoration.none },
    update(decorations, tr) {
        decorations = decorations.map(tr.changes)
        for (const effect of tr.effects) {
            if (effect.is(setErrorHighlight)) {
                const builder = new RangeSetBuilder()
                for (const { from, to } of effect.value) {
                    builder.add(
                        from,
                        to,
                        errorMark
                    )
                }
                return builder.finish()
            }
        }
        return decorations
    },
    provide: f => EditorView.decorations.from(f)
})

const syntaxField = StateField.define({
    create() { return Decoration.none },

    update(decorations, tr) {
        decorations = decorations.map(tr.changes)
        for (const effect of tr.effects) {
            if (effect.is(setSyntaxHighlight)) {
                const builder = new RangeSetBuilder()
                // must add in sorted order
                const sorted = [...effect.value].sort((a, b) => a.from - b.from)
                for (const { from, to, cls } of sorted) {
                    builder.add(from, to, Decoration.mark({ class: cls }))
                }
                return builder.finish()
            }
        }
        return decorations
    },

    provide: f => EditorView.decorations.from(f)
})

function findHoleAtPos(holeDecorations, pos) {
    let found = null;
    holeDecorations.between(pos, pos, (from, to, deco) => {
        found = { from, to, id: deco.spec.id };
        return false;
    });
    return found;
}

const holeClickHandler = EditorView.domEventHandlers({
    mousedown(event, view) {
        const pos = view.posAtCoords({ x: event.clientX, y: event.clientY });
        if (pos == null) return false;

        const holeDecorations = view.state.field(holeField);
        const hole = findHoleAtPos(holeDecorations, pos);

        if (hole) {
            if (lastGoal !== hole.id) {
                showGoalAsIs = true
                lastGoal = hole.id
            }
            showingHint = false
            goalNormalised = 'Waiting for goal...'
            goalAsIs = 'Waiting for goal...'
            updateGoalText()

            // event.preventDefault();
            // console.log(`Clicked hole ${hole.id}`);
            // GoalHeader.textContent = `Goal ${hole.id}:`
            ws.send(JSON.stringify({ kind: 'HoleInformation', holeId: hole.id }))
            ws.send(JSON.stringify({ kind: 'HoleRawInformation', holeId: hole.id }))

            const holeContent = view.state.doc
                .sliceString(hole.from, hole.to)
                .replace(/^\{!/, '').replace(/!\}$/, '')
                .trim();
            if (holeContent.length === 0) {
                GoalHave.textContent = ""
            } else {
                ws.send(JSON.stringify({ kind: 'HoleType', holeId: hole.id, holeContent: holeContent }))
                // Currently, inferred type is always normalised due to indistinguishiability of messages
                // ws.send(JSON.stringify({ kind: 'HoleRawType', holeId: hole.id, holeContent: holeContent }))
            }
            return false;
        }
        return false;
    }
});


let startState = EditorState.create({
    doc: "",
    extensions: [
        basicSetup,
        holeField,
        errorField,
        holeClickHandler,
        syntaxField,
        keymap.of([{
            key: "Tab",
            run: (view) => {
                view.dispatch(view.state.replaceSelection("    "));
                return true;
            }
        }])
    ]
})

let view = new EditorView({
    state: startState,
    parent: document.getElementById('editor')
})

// view.dispatch({effects: setGoalHighlight.of([{ from: 1, to: 5 }, { from: 8, to: 20 }])})


// view.dispatch({effects: setGoalHighlight.of([{ from: 25, to: 30 }])})

function saveAndTypecheck() {
    lastGoal = -1
    showGoalAsIs = true
    view.dispatch({ effects: setErrorHighlight.of([]) })
    ws.send(JSON.stringify({ kind: 'SaveAndTypecheck', content: view.state.doc.toString() }));
    status.textContent = 'Syncing...';
}

btn.onclick = () => {
    saveAndTypecheck()
};

giveButton.onclick = () => {
    const holeDecorations = view.state.field(holeField);
    const pos = view.state.selection.main.head;
    const hole = findHoleAtPos(holeDecorations, pos);
    if (!hole) return;


    const holeContent = view.state.doc
        .sliceString(hole.from, hole.to)
        .replace(/^\{!/, '').replace(/!\}$/, '')
        .trim()
        .replace(/(?<![^\s])\?(?![^\s])/g, '{!  !}'); //replace standalone ? with {!!}

    if (!holeContent) return;

    view.dispatch({
        changes: { from: hole.from, to: hole.to, insert: holeContent }
    });

    saveAndTypecheck();
};

caseSplitButton.onclick = () => {
    const holeDecorations = view.state.field(holeField);
    const pos = view.state.selection.main.head;
    const hole = findHoleAtPos(holeDecorations, pos);
    if (!hole) return;


    const holeContent = view.state.doc
        .sliceString(hole.from, hole.to)
        .replace(/^\{!/, '').replace(/!\}$/, '')
        .trim();

    if (!holeContent) {
        status.textContent = 'Please write the name(s) of the variable(s) to case split into the hole!'
        return;
    }

    ws.send(JSON.stringify({ kind: 'CaseSplit', holeId: hole.id, holeContent: holeContent }));
}

makeHoleButton.onclick = () => {
    const { from, to } = view.state.selection.main;
    const selected = view.state.doc.sliceString(from, to).trim();
    const insert = `{! ${selected} !}`;
    view.dispatch({ changes: { from, to, insert } });
    saveAndTypecheck();
};

refineButton.onclick = () => {
    const holeDecorations = view.state.field(holeField);
    const pos = view.state.selection.main.head;
    const hole = findHoleAtPos(holeDecorations, pos);
    if (!hole) return;
    ws.send(JSON.stringify({ kind: 'Refine', holeId: hole.id }))
}

GoalHeader.onclick = () => {
    if (!showingHint) {
        showGoalAsIs = !showGoalAsIs
        updateGoalText()
    }
}


function extractRange(str) {
    // Multi-line: LINE.COL-LINE.COL
    const multi = str.match(/(\d+)\.(\d+)-(\d+)\.(\d+)/);
    if (multi) return {
        start: { line: parseInt(multi[1]), col: parseInt(multi[2]) },
        end: { line: parseInt(multi[3]), col: parseInt(multi[4]) },
    };

    // Single-line: LINE.COL-COL
    const single = str.match(/(\d+)\.(\d+)-(\d+)/);
    if (single) return {
        start: { line: parseInt(single[1]), col: parseInt(single[2]) },
        end: { line: parseInt(single[1]), col: parseInt(single[3]) },
    };

    return null;
}

ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);

    if (msg.kind === 'ready') {
        sessionStorage.setItem('agdaSessionFile', msg.filename);
        if (msg.fileContent) {
            view.dispatch({
                changes: { from: 0, to: view.state.doc.length, insert: msg.fileContent }
            });
        }
        status.textContent = `Editing: ${msg.filename}`;
        editor.disabled = false;
        btn.disabled = false;

        if (msg.lessons?.length) {
            const lessonMap = new Map<string, string>();

            // Group by folder
            const groups = new Map<string, typeof msg.lessons>();
            for (const lesson of msg.lessons) {
                const parts = lesson.name.split('/');
                const folder = parts.length > 1 ? parts.slice(0, -1).join('/') : '';
                if (!groups.has(folder)) groups.set(folder, []);
                groups.get(folder)!.push(lesson);
                lessonMap.set(lesson.name, lesson.content);
            }

            const loadBtn = document.getElementById('load-example') as HTMLButtonElement;

            const dropdown = document.createElement('div');
            dropdown.style.cssText = `
            display: none; position: absolute;
            background: #fff; border: 1px solid #ccc; border-radius: 6px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.12);
            z-index: 100; min-width: 200px; max-height: 320px;
            overflow-y: auto; padding: 4px 0;
        `;
            document.body.appendChild(dropdown);

            for (const [folder, items] of groups) {
                if (folder) {
                    const label = document.createElement('div');
                    label.textContent = folder;
                    label.style.cssText = 'padding: 6px 12px 2px; font-size: 0.75em; color: #999; font-weight: bold; text-transform: uppercase;';
                    dropdown.appendChild(label);
                }
                for (const { name, content } of items) {
                    const item = document.createElement('div');
                    item.textContent = name.split('/').pop()!.replace('.agda', '');
                    item.style.cssText = 'padding: 6px 16px; cursor: pointer; font-size: 0.9em;';
                    item.onmouseenter = () => item.style.background = '#f0f0f0';
                    item.onmouseleave = () => item.style.background = '';
                    item.onclick = () => {
                        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: content } });
                        dropdown.style.display = 'none';
                    };
                    dropdown.appendChild(item);
                }
            }

            loadBtn.addEventListener('click', (e) => {
                const rect = loadBtn.getBoundingClientRect();
                dropdown.style.left = `${rect.left + window.scrollX}px`;
                dropdown.style.top = `${rect.bottom + window.scrollY + 4}px`;
                dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
                e.stopPropagation();
            });

            document.addEventListener('click', () => dropdown.style.display = 'none');
        }
    }

    if (msg.kind === 'ack') {
        status.textContent = `Saved to ${msg.filename} ✓`;
    }

    if (msg.kind === 'holes') {

        if ('visibleGoals' in msg.content.info) {
            view.dispatch({ effects: setSyntaxHighlight.of(pendingHighlights) })
            pendingHighlights = []
            status.textContent = `Loaded!` // ${JSON.stringify(msg, null, "\t")}`
            const rawHoles = msg.content.info.visibleGoals
            const holes = []
            for (const h of rawHoles) {
                const ch = h.constraintObj
                for (const r of ch.range) {
                    holes.push({ id: ch.id, from: r.start.pos - 1, to: r.end.pos - 1 })
                }
            }
            view.dispatch({ effects: setGoalHighlight.of(holes) })

            if (rawHoles.length === 0) {
                showingHint = true
                if (!justGaveAction) {
                    GoalHeader.textContent = 'All done!';
                    GoalHave.textContent = '';
                    GoalContext.textContent = '';
                    lastGoal = -1;
                }
                justGaveAction = false
            }
        }

        if (msg.content.info.kind === 'Error') {
            pendingHighlights = []
            // status.textContent = `Error: ${JSON.stringify(msg)}`
            status.textContent = `Error: ${msg.content.info.error.message.split('\n').slice(1).join('\n')}`
            // status.textContent = `Error: ${JSON.stringify(msg,null,"\t")}`
        } else if ('errors' in msg.content.info && msg.content.info.errors.length > 0) {
            view.dispatch({ effects: setSyntaxHighlight.of(pendingHighlights) })
            pendingHighlights = []

            let content = ''
            const ranges = []
            for (const e of msg.content.info.errors) {
                const lines = e.message.split('\n');
                const firstLine = lines[0];
                const lastLine = lines[lines.length - 1];
                const body = lines.slice(1, -1).join('\n');
                const position = extractRange(lastLine)
                if (!firstLine.includes('[UnsolvedConstraints]')) {
                    content += body + '\n'

                    ranges.push({
                        from: view.state.doc.line(position.start.line).from + position.start.col - 1,
                        to: view.state.doc.line(position.end.line).from + position.end.col - 1
                    })
                } else {
                    content += body + '\n' + lastLine + '\n'
                }
            }
            view.dispatch({ effects: setErrorHighlight.of(ranges) })
            status.textContent = `Error: ${content}`
        } else if ('goalInfo' in msg.content.info) {
            if ('expr' in msg.content.info.goalInfo) {
                // inferred normalisation by message indistinguishable to AsIs, so goal is always normalised
                GoalHave.textContent = `Have: ${msg.content.info.goalInfo.expr}`
            } else {
                if (msg.content.info.goalInfo.rewrite === 'Normalised') {
                    showingHint = false
                    goalNormalised = `Goal:  ${msg.content.info.goalInfo.type}`
                    updateGoalText()

                    let context = ''
                    for (const { binding, reifiedName, inScope } of msg.content.info.goalInfo.entries.reverse()) {
                        context += reifiedName + ' : ' + binding
                        if (!inScope) {
                            context += ' (not in Scope)'
                        }
                        context += '\n'
                    }
                    GoalContext.textContent = context
                } else if (msg.content.info.goalInfo.rewrite === 'AsIs') {
                    showingHint = false
                    goalAsIs = `Goal:  ${msg.content.info.goalInfo.type}`
                    updateGoalText()
                }
            }
        } else if (msg.content.info.kind === 'IntroConstructorUnknown') {
            showingHint = true
            GoalHeader.textContent = `Possible constructors:\n`
            for (const c of msg.content.info.constructors) {
                GoalHeader.textContent += c + `\n`
            }
            GoalHave.textContent = ''
            GoalContext.textContent = ''
        } else if (msg.content.info.kind === 'IntroNotFound') {
            showingHint = true
            GoalHeader.textContent = `No hints found`
            GoalHave.textContent = ''
            GoalContext.textContent = ''
        } else if (msg.content.info.kind === 'Intro') {
            showingHint = true
            GoalHeader.textContent = `Intro: ${msg.content.info.message}`
            GoalHave.textContent = ''
            GoalContext.textContent = ''
        }
    }

    if (msg.kind === 'RunningInfo') {
        status.textContent = `Loading:\n` + msg.content.message.replace(/\s*\(.*?\)/g, '').trim()
    }

    if (msg.kind === 'GiveAction') {
        justGaveAction = true
        showingHint = true
        GoalHeader.textContent = `Possible constructor:\n`
        GoalHeader.textContent += msg.content.giveResult.str
        GoalHave.textContent = ''
        GoalContext.textContent = ''
        saveAndTypecheck()

    }

    if (msg.kind === 'highlight') {
        for (const pl of msg.content.info.payload) {
            const cls = pl.atoms.map(a => atomClass[a]).find(Boolean)
            if (cls && cls !== 'agda-hole') {  // holes handled separately
                pendingHighlights.push({ from: pl.range[0] - 1, to: pl.range[1] - 1, cls })
            }
        }
    }

    if (msg.kind === 'highlight') {
        try {
            let hadError = false
            const ranges = []
            // console.log(`checking for payloads on ${JSON.stringify(msg, null, "\t")}`)
            for (const pl of msg.content.info.payload) {
                if (pl.atoms.includes("error")) {
                    console.log(`received payload ${JSON.stringify(pl, null, "\t")}`)
                    ranges.push({ from: pl.range[0] - 1, to: pl.range[1] - 1 })
                    hadError = true
                }
            }

            if (hadError) {
                view.dispatch({ effects: setErrorHighlight.of(ranges) })
                // status.textContent = `Errors at: ${JSON.stringify(ranges, null, "\t")}`
            }
        } catch (e) {
            // console.log(e)
        }
    }

    if (msg.kind === 'MakeCase') {
        const ip = msg.content.interactionPoint;
        // Use the first and last range entry in case there are multiple
        const firstRange = ip.range[0];
        const lastRange = ip.range[ip.range.length - 1];

        // Get the full lines that the hole spans
        const startLine = view.state.doc.line(firstRange.start.line);
        const endLine = view.state.doc.line(lastRange.end.line);

        // Detect leading whitespace from the first line
        const indent = startLine.text.match(/^(\s*)/)[1];

        // Reindent each clause from Agda with the original indent
        const replacement = msg.content.clauses
            .map(clause => indent + clause.replace(/\?/g, '{! !}'))
            .join('\n');

        view.dispatch({
            changes: {
                from: startLine.from,
                to: endLine.to,
                insert: replacement
            }
        });

        saveAndTypecheck();
    }

    if (msg.kind === 'timeout') {
        status.textContent = `Server timeout.\nMaybe a function is not terminating?`
    }
};

/*

{
    "clauses": [
        "not false = ?",
        "not true = ?"
    ],
    "interactionPoint": {
        "id": 0,
        "range": [
            {
                "end": {
                    "col": 13,
                    "line": 6,
                    "pos": 89
                },
                "start": {
                    "col": 9,
                    "line": 6,
                    "pos": 85
                }
            }
        ]
    },
    "kind": "MakeCase",
    "variant": "Function"
}


*/