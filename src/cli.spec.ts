import { beforeAll, describe, expect, it } from 'vitest';
import { execSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(__dirname, '..');
const cli = join(root, 'bin', 'cli.js');
const pkg = require('../package.json');

function run(args: string[], input?: string) {
    return spawnSync(process.execPath, [cli, ...args], {
        cwd: root,
        encoding: 'utf-8',
        input,
    });
}

describe('cli', () => {
    beforeAll(() => {
        execSync('npm run build', { cwd: root, stdio: 'ignore' });
    }, 60_000);

    it('should print the version for --version and -v', () => {
        for (const flag of ['--version', '-v']) {
            const result = run([flag]);
            expect(result.status).toBe(0);
            expect(result.stdout.trim()).toBe(pkg.version);
        }
    });

    it('should exit with code 1 and a one-line message when the file cannot be read', () => {
        const result = run(['does-not-exist.txt']);
        expect(result.status).toBe(1);
        expect(result.stdout).toBe('');
        expect(result.stderr.trim().split('\n')).toHaveLength(1);
        expect(result.stderr).toContain('does-not-exist.txt');
    });

    it('should read links from a file', () => {
        const dir = mkdtempSync(join(root, 'tmp-cli-'));
        const file = join(dir, 'input.txt');
        writeFileSync(file, 'x https://docs.google.com/document/d/f/edit y');
        const result = run([file]);
        execSync(`rm -rf "${dir}"`);
        expect(result.status).toBe(0);
        expect(result.stdout.trim()).toBe('- https://docs.google.com/document/d/f/edit');
    });

    it('should read from stdin when no file is given', () => {
        const result = run([], 'a https://docs.google.com/document/d/s/edit b');
        expect(result.status).toBe(0);
        expect(result.stdout.trim()).toBe('- https://docs.google.com/document/d/s/edit');
    });
});
