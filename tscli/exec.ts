import { spawnSync } from "child_process";


export function execShell(cmd: string, args: string[])
{

    let child = spawnSync(cmd, args, {
        stdio: [null, process.stdout, process.stderr],
        shell: process.platform === 'win32' ? true : undefined,
    });

    if (child.status) {
        process.exit(child.status);
    }

    if (child.error) {
        console.error(child.error);
        process.exit(1);
    }
}
