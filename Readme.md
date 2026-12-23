# AgdaWeb – Agda in the browser

AgdaWeb is a browser-based editor for [Agda](https://github.com/agda/agda). Students open a web page and work on Agda files with the usual interactive features (type checking, goals and holes, case splitting, refining) without installing Agda themselves. Agda runs on a server, and the browser talks to it over WebSockets.

It was built for teaching: the server ships with a set of lessons (see [`lessons/`](lessons)) that can be loaded directly from the editor.

<!-- TODO: screenshot or GIF of the editor with the goals panel -->
<!-- ![AgdaWeb screenshot](docs/screenshot.png) -->

## Features

- **Type checking** of the current file ("Save and typecheck"), with Agda's syntax highlighting shown in the editor
- **Holes and goals:** click into a hole `{! !}` to see its goal type and context
- **Give**, **Case split**, **Make hole** and **Hint** (refine), as in Agda's Emacs mode
- **Lessons:** all `.agda` files in `lessons/` (including subfolders) appear in the "Load example" menu
- **Sessions:** each browser tab gets its own file in `sessions/`, and reloading the page in the same tab resumes it
- **Timeouts:** if Agda stops responding (e.g. a non-terminating definition), the Agda process is restarted and the user is told

## How it works

```
Browser (CodeMirror 6)  ⇄  WebSocket  ⇄  Node.js server (Server.ts)  ⇄  agda --interaction-json
```

Agda's interactive editing features are normally used through Emacs or VS Code, which talk to Agda over its *interaction protocol*: commands like `IOTCM … (Cmd_load …)` on stdin, and responses (`DisplayInfo`, `HighlightingInfo`, `MakeCase`, `GiveAction`, …) on stdout.

AgdaWeb puts this protocol behind a small, typed WebSocket API:

- **Server (`Server.ts`)** starts one `agda --interaction-json` process per connection. It translates client messages (`SaveAndTypecheck`, `HoleInformation`, `HoleType`, `CaseSplit`, `Refine`, …) into Agda interaction commands, parses Agda's JSON responses line by line, and forwards them to the browser by kind. It also serves the built frontend and the lesson files.
- **Frontend (`src/main.ts`)** is a CodeMirror 6 editor. It marks holes, applies Agda's highlighting and edits (give, case split), and shows goal types and contexts in a side panel.

The command reference for Agda's interaction protocol is in the Agda sources (`src/full/Agda/Interaction/Base.hs`).

`LanugageServer.ts` and the `agda-language-server` submodule are an experiment with the [Agda Language Server](https://github.com/agda/agda-language-server) (LSP) as an alternative backend. The main server does not use them.

## Requirements

- [Node.js](https://nodejs.org/) (with npm)
- [Agda](https://agda.readthedocs.io/en/latest/getting-started/installation.html) on your `PATH` (developed with Agda 2.8.0)
- Optional: the Agda standard library, if lessons or user files import it

## Getting started

```sh
git clone https://github.com/ArvedFriedemann/AgdaWeb.git
cd AgdaWeb
npm install --save-dev vite esbuild@^0.27.0
npm run build    # builds the frontend into dist/
npm run start    # starts the server on port 3000
```

Then open <http://localhost:3000>. The server also prints its address in the local network, so students on the same network can connect directly.

For development, `npm run dev` rebuilds the frontend on changes and runs the server.

## Adding lessons

Put `.agda` files into `lessons/`. Subfolders become groups in the "Load example" menu. New sessions start from `lessons/-Welcome.agda`.

## Status and limitations

AgdaWeb is a working prototype used for teaching.

- There is **no authentication**, and every connection runs its own Agda process on the server. Only run it in a trusted network, e.g. a classroom.
- Session files in `sessions/` are kept until deleted manually.
- Error messages are shown as Agda reports them.