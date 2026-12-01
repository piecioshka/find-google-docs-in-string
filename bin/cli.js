#!/usr/bin/env node

const fs = require('fs');

const minimist = require('minimist');
const pkg = require('../package.json');
const finder = require('../dist/index').find;
const formatter = require('../dist/formatters/list').format;

const argv = minimist(process.argv.slice(2), {
    boolean: ['help', 'version'],
    alias: { h: 'help', v: 'version' },
});

const filename = (argv._[0] || '').toString().trim();

function showHelp() {
    console.log(
        `${pkg.description}\n\n  $ ${pkg.name} /path/to/text/file\n  $ cat file.txt | ${pkg.name}`
    );
}

function readStdin() {
    return new Promise((resolve, reject) => {
        const chunks = [];
        process.stdin.on('data', (chunk) => chunks.push(chunk));
        process.stdin.on('end', () => resolve(Buffer.concat(chunks)));
        process.stdin.on('error', reject);
    });
}

(async () => {
    if (argv.version) {
        console.log(pkg.version);
        return;
    }

    if (argv.help || (!filename && process.stdin.isTTY)) {
        showHelp();
        return;
    }

    let contentBuffer;
    try {
        contentBuffer = filename
            ? await fs.promises.readFile(filename)
            : await readStdin();
    } catch (err) {
        const source = filename ? `"${filename}"` : 'stdin';
        const reason = err.code || err.message;
        console.error(`${pkg.name}: cannot read ${source} (${reason})`);
        process.exitCode = 1;
        return;
    }

    const links = finder(contentBuffer.toString('utf-8'));
    const result = formatter(links);
    if (result) {
        console.log(result);
    }
})();
