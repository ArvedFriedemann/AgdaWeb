// npx tsx Server.ts
import { spawn, ChildProcessWithoutNullStreams } from 'child_process';
import { createWriteStream } from 'fs';

class AgdaServer {
    private readonly agda: ChildProcessWithoutNullStreams
    private readonly listeners: Map<string, ((o: Object) => void)[]> = new Map()
    public constructor() {
        this.agda = spawn('agda', ['--interaction-json'], {
            cwd: './',
            stdio: ['pipe', 'pipe', 'pipe']
        });

        const logFile = createWriteStream('agda.log'); //TODO: different file for different servers
        this.agda.stderr.on('data', (chunk: Buffer) => logFile.write(chunk));

        let buf = ''
        this.agda.stdout.on('data', (chunk: Buffer) => {
            buf += chunk.toString()
            const parts = buf.split('JSON>');

            // Last part is incomplete (not yet followed by 'JSON>')
            buf = parts.pop() ?? '';

            for (const lines of parts) {
                for (const part of lines.split('\n').filter(l => l.trim())) {
                    let msg = undefined
                    try {
                        msg = JSON.parse(part)
                        // console.log('[DECODED]:\n' + JSON.stringify(msg))
                        for (const lstn of this.listeners.get(msg.kind) ?? []) {
                            lstn(msg)
                        }
                    } catch (e) {
                        console.log('parse error on input:\n' + part)
                    }
                }
            }
            // console.log(chunk.toString())
        });
    }

    private runCommand(cmd: String) {
        this.agda.stdin.write(cmd + '\n')
    }

    public load(adr: String) {
        //TODO: WARNING: Verify proper address here!
        this.runCommand('IOTCM "." None Direct (Cmd_load "' + adr + '" [])')
    }

    public subscribe(type: string, ctd: (o: Object) => void) {
        if (!this.listeners.has(type)) { this.listeners.set(type, []) }
        this.listeners.get(type)?.push(ctd)
    }
}

function startServer() {
    const serv = new AgdaServer()
    serv.subscribe('DisplayInfo', (msg) => console.log('[DECODED]:\n' + JSON.stringify(msg)))
    // documentation for commands is in the types in agda/src/full/Agda/Interaction/Base.hs
    serv.load('./testfiles/Test.agda')
}

startServer()



