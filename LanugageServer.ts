// npx tsx Server.ts
import { spawn, ChildProcessWithoutNullStreams } from 'child_process';
import { createWriteStream } from 'fs';
import { resolve } from 'path';

const als: ChildProcessWithoutNullStreams = spawn('stack', ['run'], {
    cwd: './agda-language-server',
    stdio: ['pipe', 'pipe', 'pipe']
});

const logFile = createWriteStream('als.log');
als.stderr.on('data', (chunk: Buffer) => logFile.write(chunk));

als.on('exit', (code: number) => {
    console.log('[ALS exited]', code);
});


// ── Encode ────────────────────────────────────────────────────────────────────
function send(msg: object): void {
    const body = JSON.stringify(msg);
    als.stdin.write(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`);
}

const pending = new Map<number, (msg: LspMessage) => void>();
let nextId = 1;

function sendAndReceive(method: string, params: unknown): Promise<LspMessage> {
    const id = nextId++;
    return new Promise((resolve) => {
        pending.set(id, resolve);
        send({ jsonrpc: '2.0', id, method, params });
    });
}

// ── Decode ────────────────────────────────────────────────────────────────────
let buf: string = '';
als.stdout.on('data', (chunk: Buffer) => {
    buf += chunk.toString();
    while (true) {
        const sep: number = buf.indexOf('\r\n\r\n');
        if (sep === -1) break;

        const len: number = parseInt(buf.match(/Content-Length: (\d+)/i)![1]);
        const bodyStart: number = sep + 4;
        if (buf.length < bodyStart + len) break;

        const msg = JSON.parse(buf.slice(bodyStart, bodyStart + len));
        buf = buf.slice(bodyStart + len);

        if (msg.method !== undefined && msg.id !== undefined) {
            // Server-initiated request — respond with its own id
            console.log('[server request]', msg.method, msg.id);

            let result: unknown;
            switch (msg.method) {
                case 'client/registerCapability':
                    send({ jsonrpc: '2.0', id: msg.id, result: null });
                    break;
                case 'workspace/configuration':
                    send({ jsonrpc: '2.0', id: msg.id, result: [{commandLineOptions: []}]});
                    break;
            }
        } else if (msg.id !== undefined && pending.has(msg.id)) {
            pending.get(msg.id)!(msg);
            pending.delete(msg.id);
        } else {
            console.log('[notification]', JSON.stringify(msg, null, 2));
        }
    }
});

// ── Handshake ─────────────────────────────────────────────────────────────────
async function main() {
    const rootUri = `file://${resolve('./testfiles')}`;
    const fileUri = `file://${resolve('./testfiles/Test.agda')}`;

    const result = await sendAndReceive('initialize', {
        processId: 1,
        rootUri,
        capabilities: {
            workspace: {
                didChangeConfiguration: {
                    dynamicRegistration: true
                },
                configuration: true
            }
        }
    });

    // console.log('←', JSON.stringify(result, null, 2));

    send({ jsonrpc: '2.0', method: 'initialized', params: {} });

    await new Promise(resolve => setTimeout(resolve, 1000));

    send({
        jsonrpc: '2.0',
        method: 'textDocument/didOpen',
        params: {
            textDocument: {
                uri: fileUri,
                languageId: 'agda',
                version: 1,
                text: require('fs').readFileSync('./testfiles/Test.agda', 'utf8')
            }
        }
    });

    await new Promise(resolve => setTimeout(resolve, 1000));


    // send({ jsonrpc: '2.0', method: 'initialized', params: {} });

    // await openAndWaitForTypecheck('./testfiles/Test.agda', '-- agda source');
    // openAndWaitForTypecheck(fileUri, '-- agda source');

    const hover = await sendAndReceive('textDocument/hover', {
        textDocument: { uri: fileUri },
        position: { line: 0, character: 7 }
    });

    console.log('←', JSON.stringify(hover, null, 2));
}

main();