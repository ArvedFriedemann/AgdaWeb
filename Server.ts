import { spawn, ChildProcessWithoutNullStreams } from 'child_process';

const als: ChildProcessWithoutNullStreams = spawn('stack', ['run'], {
  cwd: './agda-language-server',
  stdio: ['pipe', 'pipe', 'pipe']
});

als.stderr.on('data', (chunk: Buffer) => {
  console.log('[ALS alive]', chunk.toString());
});

als.on('exit', (code: number) => {
  console.log('[ALS exited]', code);
});


// ── Encode ────────────────────────────────────────────────────────────────────
function send(msg: object): void {
  const body = JSON.stringify(msg);
  als.stdin.write(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`);
}

// ── Decode ────────────────────────────────────────────────────────────────────
let buf: string = '';
als.stdout.on('data', (chunk: Buffer) => {
  buf += chunk.toString();
  const sep: number = buf.indexOf('\r\n\r\n');
  if (sep === -1) return;

  const len: number = parseInt(buf.match(/Content-Length: (\d+)/i)![1]);
  const bodyStart: number = sep + 4;
  if (buf.length < bodyStart + len) return;

  const msg: Record<string, unknown> = JSON.parse(buf.slice(bodyStart, bodyStart + len));
  buf = buf.slice(bodyStart + len);

  console.log('←', msg);
  if (msg['id'] === 1) onInitialized();
});

// ── Handshake ─────────────────────────────────────────────────────────────────
send({ 
    jsonrpc: '2.0', 
    id: 1, 
    method: 'initialize', 
    params: {
        processId: process.pid,
        rootUri: 'file:///path/to/ada/project',
        capabilities: {}
    }   
});

function onInitialized(): void {
  send({ jsonrpc: '2.0', method: 'initialized', params: {} });

  send({ jsonrpc: '2.0', id: 2, method: 'textDocument/hover', params: {
    textDocument: { uri: 'file:///path/to/ada/project/main.adb' },
    position: { line: 0, character: 5 }
  }});
}