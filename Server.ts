// npx tsx Server.ts
import { spawn, ChildProcessWithoutNullStreams } from 'child_process';
import { createWriteStream } from 'fs';

function startServer() {
    const als: ChildProcessWithoutNullStreams = spawn('agda', ['--interaction-json'], {
        cwd: './',
        stdio: ['pipe', 'pipe', 'pipe']
    });

    const logFile = createWriteStream('agda.log'); //TODO: different file for different servers
    als.stderr.on('data', (chunk: Buffer) => logFile.write(chunk));

    let buf = ''
    als.stdout.on('data', (chunk: Buffer) => {
        buf += chunk.toString()
        const parts = buf.split('JSON>');

        // Last part is incomplete (not yet followed by 'JSON>')
        buf = parts.pop() ?? '';

        for (const lines of parts) {
            for (const part of lines.split('\n').filter(l => l.trim())) {
                let msg = undefined
                try {
                    msg = JSON.parse(part)
                    console.log('[DECODED]:\n' + JSON.stringify(msg))
                } catch (e) {
                    console.log('parse error on input:\n' + part)
                }
            }
        }
        // console.log(chunk.toString())
    });

    als.stdin.write('IOTCM "./testfiles/" None Direct (Cmd_load "./testfiles/Test.agda" [])\n')

}

startServer()



