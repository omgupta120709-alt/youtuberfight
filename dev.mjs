import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const npmBin = isWin ? 'npm.cmd' : 'npm';

const procs = [
  spawn(npmBin, ['--workspace=apps/server', 'run', 'dev'], { stdio: 'inherit', shell: isWin }),
  spawn(npmBin, ['--workspace=apps/client', 'run', 'dev'], { stdio: 'inherit', shell: isWin }),
];

function shutdown() {
  for (const p of procs) {
    p.kill();
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
