import { execFileSync } from 'node:child_process';

const appDir = 'app/rolnopol';

function run(command: string, args: string[], cwd?: string) {
  execFileSync(command, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
}

run('git', ['submodule', 'update', '--init', '--depth', '1', appDir]);
// The app won't boot without its devDependencies; install scripts are not needed and stay off.
run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], appDir);
