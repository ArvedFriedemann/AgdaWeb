// npx tsx Server.ts
import { spawn, ChildProcessWithoutNullStreams, execSync } from 'child_process';
import { createWriteStream } from 'fs';

import os from 'os'
import http from 'http';
import fs from 'fs';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';

class AgdaServer {
    private agda: ChildProcessWithoutNullStreams | null = null
    private readonly listeners: Map<string, ((o: Object) => void)[]> = new Map()
    private requestTimeout: ReturnType<typeof setTimeout> | null = null
    public constructor(private readonly onTimeout: () => void) {
        this.spawn()
    }

    private spawn() {

        this.agda = spawn('agda', [
            '--interaction-json',
            '--no-unicode',
            '--hidden-argument-puns',
            // `--library-file=${os.homedir()}/.agda/libraries`
        ], {
            // cwd: './',
            cwd: path.resolve(__dirname),
            stdio: ['pipe', 'pipe', 'pipe']
        })

        const logFile = createWriteStream('agda.log'); //TODO: different file for different servers
        this.agda.stderr.on('data', (chunk: Buffer) => logFile.write(chunk));

        let buf = ''
        this.agda.stdout.on('data', (chunk: Buffer) => {
            buf += chunk.toString()
            const lines = buf.split('\n')

            // Last part is incomplete (not yet followed by '\n>')
            buf = lines.pop() ?? '';

            for (const part of lines) {
                const trimmed = part.trim()
                if (!trimmed || trimmed === 'JSON>') continue

                // for (const part of lines.split('\n').filter(l => l.trim())) {
                let msg = undefined
                try {
                    msg = JSON.parse(part)
                    console.log('[DECODED]:\n' + JSON.stringify(msg, null, "\t"))

                    if (msg.kind === 'RunningInfo') {
                        this.startRequestTimeout(15_000) // still alive, reset timer
                    } if (['DisplayInfo', 'MakeCase'].includes(msg.kind)) {
                        this.clearRequestTimeout()
                    }

                    for (const lstn of this.listeners.get(msg.kind) ?? []) {
                        lstn(msg)
                    }
                } catch (e) {
                    console.log('parse error on input:\n' + part)
                }
                // }
            }
            // console.log(chunk.toString())
        });
    }

    private killAgda() {
        this.agda?.kill()
        this.agda = null
    }

    private startRequestTimeout(ms = 5_000) {
        this.clearRequestTimeout()
        this.requestTimeout = setTimeout(() => {
            console.warn('[AgdaServer] Request timed out')
            this.killAgda()
            this.onTimeout()
        }, ms)
    }

    private clearRequestTimeout() {
        if (this.requestTimeout !== null) {
            clearTimeout(this.requestTimeout)
            this.requestTimeout = null
        }
    }

    private runCommand(cmd: String) {
        if (this.agda === null) { this.spawn() }
        this.startRequestTimeout()
        this.agda.stdin.write(cmd + '\n')
    }

    public load(adr: String) {
        //TODO: WARNING: Verify proper address here!
        this.runCommand(`IOTCM "${adr}" Interactive Direct (Cmd_load "${adr}" [])`)
    }

    public holeInfo(adr: String, id: number) {
        //TODO: WARNING: Verify proper address here!
        this.runCommand(`IOTCM "${adr}" None Direct (Cmd_goal_type_context Normalised ${id} noRange "")`)
    }

    public holeRawType(adr: String, id: number) {
        //TODO: WARNING: Verify proper address here!
        this.runCommand(`IOTCM "${adr}" None Direct (Cmd_goal_type AsIs ${id} noRange "")`)
    }

    public holeRawInfer(adr: String, id: number, cont: String) {
        if (cont.length === 0) { return }
        //TODO: WARNING: Verify proper address here!
        this.runCommand(`IOTCM "${adr}" None Direct (Cmd_infer AsIs ${id} noRange "${cont}")`)
    }

    public holeInfer(adr: String, id: number, cont: String) {
        if (cont.length === 0) { return }
        //TODO: WARNING: Verify proper address here!
        this.runCommand(`IOTCM "${adr}" None Direct (Cmd_infer Normalised ${id} noRange "${cont}")`)
    }

    public caseSplit(adr: String, id: number, cont: String) {
        if (cont.length === 0) { return }
        //TODO: WARNING: Verify proper address here!
        this.runCommand(`IOTCM "${adr}" None Direct (Cmd_make_case ${id} noRange "${cont}")`)
    }

    public subscribe(type: string, ctd: (o: Object) => void) {
        if (!this.listeners.has(type)) { this.listeners.set(type, []) }
        this.listeners.get(type)?.push(ctd)
    }

    public refine(adr: String, id: number, cont: String) {
        this.runCommand(`IOTCM "${adr}" None Direct (Cmd_refine_or_intro True ${id} noRange "${cont}")`)
    }
}

type SyncMessage =
    { kind: 'SaveAndTypecheck', content: string }
    | { kind: 'HoleInformation', holeId: number }
    | { kind: 'HoleRawInformation', holeId: number }
    | { kind: 'HoleType', holeId: number, holeContent: string }
    | { kind: 'HoleRawType', holeId: number, holeContent: string }
    | { kind: 'CaseSplit', holeId: number, holeContent: string }
    | { kind: 'Refine', holeId: number }

type ClientMessage = SyncMessage; // extend here as you add more message types

import os from 'os';

function getLocalIP(): string {
    const interfaces = os.networkInterfaces();
    for (const iface of Object.values(interfaces)) {
        for (const config of iface ?? []) {
            if (config.family === 'IPv4' && !config.internal) {
                return config.address;
            }
        }
    }
    return 'localhost';
}


function startServer() {


    const server = http.createServer((req, res) => {
        if (req.url === undefined) { return }
        const reqUrl = path.resolve(req.url)
        const filePath = path.join(__dirname, 'dist', reqUrl);
        if (reqUrl === '/' || reqUrl === '/index.html') {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            fs.createReadStream(path.join(__dirname, 'dist', 'index.html')).pipe(res);
            return;
        }

        // Vite puts the JS bundle in dist/assets/ with a hashed name
        // so we serve anything under /assets/ as JavaScript
        if (reqUrl.startsWith('/assets/')) {
            res.writeHead(200, { 'Content-Type': 'application/javascript' });
            fs.createReadStream(filePath).pipe(res);
            return;
        }

        res.writeHead(404);
        res.end('Not found');
    });

    const LESSONS_DIR = path.join(__dirname, 'lessons');
    function scanLessons(dir: string, base = dir): { name: string; path: string; content: string }[] {
        if (!fs.existsSync(dir)) return [];
        return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) return scanLessons(full, base);
            if (entry.name.endsWith('.agda'))
                return [{
                    name: path.relative(base, full), // e.g. "01-intro/Bool.agda"
                    path: full,
                    content: fs.readFileSync(full, 'utf8')
                }];
            return [];
        });
    }

    const wss = new WebSocketServer({ server });

    wss.on('connection', (ws: WebSocket, req: http.IncomingMessage) => {
        const urlParams = new URLSearchParams(req.url?.split('?')[1] ?? '');
        const existingFile = urlParams.get('resume');

        const filename = (existingFile && fs.existsSync(existingFile))
            ? existingFile
            : `./sessions/session-${Date.now()}.agda`;

        if (!fs.existsSync(filename)) {
            fs.writeFileSync(filename, fs.readFileSync('./lessons/-Welcome.agda', 'utf8'));
            console.log('Created', filename);
        } else {
            console.log('Resumed', filename);
        }

        const AgdaServ = new AgdaServer(() => {
            ws.send(JSON.stringify({ kind: 'timeout' }))
        })

        ws.send(JSON.stringify({
            kind: 'ready', 
            filename, 
            fileContent: fs.readFileSync(filename, 'utf8'),
            lessons: scanLessons(LESSONS_DIR) }))

        AgdaServ.subscribe('DisplayInfo', (msg) => ws.send(JSON.stringify({ kind: 'holes', content: msg })))
        AgdaServ.subscribe('HighlightingInfo', (msg) => ws.send(JSON.stringify({ kind: 'highlight', content: msg })))
        AgdaServ.subscribe('MakeCase', (msg) => ws.send(JSON.stringify({ kind: 'MakeCase', content: msg })))
        AgdaServ.subscribe('GiveAction', (msg) => ws.send(JSON.stringify({ kind: 'GiveAction', content: msg })))
        AgdaServ.subscribe('RunningInfo', (msg) => ws.send(JSON.stringify({ kind: 'RunningInfo', content: msg })))

        ws.on('message', (data: Buffer) => {
            const msg: ClientMessage = JSON.parse(data.toString())

            if (msg.kind === 'SaveAndTypecheck') {
                fs.writeFileSync(filename, msg.content)
                ws.send(JSON.stringify({ kind: 'ack', filename: filename }))
                AgdaServ.load(filename)
            }
            if (msg.kind === 'HoleInformation') {
                AgdaServ.holeInfo(filename, msg.holeId)
            }
            if (msg.kind === 'HoleRawInformation') {
                AgdaServ.holeRawType(filename, msg.holeId)
            }
            if (msg.kind === 'HoleType') {
                AgdaServ.holeInfer(filename, msg.holeId, msg.holeContent)
            }
            if (msg.kind === 'HoleRawType') {
                AgdaServ.holeRawInfer(filename, msg.holeId, msg.holeContent)
            }
            if (msg.kind === 'CaseSplit') {
                AgdaServ.caseSplit(filename, msg.holeId, msg.holeContent)
            }
            if (msg.kind === 'Refine') {
                AgdaServ.refine(filename, msg.holeId, '')
            }
        });
    });

    server.listen(3000, '0.0.0.0', () => {
        const ip = getLocalIP();
        console.log(`Local:   http://localhost:3000`);
        console.log(`Network: http://${ip}:3000`);
    });


    // AgdaServ.subscribe('DisplayInfo', (msg) => console.log('[DECODED]:\n' + JSON.stringify(msg)))
    // documentation for commands is in the types in agda/src/full/Agda/Interaction/Base.hs
    // AgdaServ.load('./testfiles/Test.agda')
}

startServer()



