const fs = require('fs');
const os = require('os');
const path = require('path');

const test = require('ava');

const shell = require('..');

const CWD = process.cwd();

test.beforeEach(() => {
  shell.config.resetForTesting();
});

test.afterEach.always(() => {
  process.chdir(CWD);
});

test('ls with a ** glob lists only matched paths, not bare names from inside matched directories', t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shelljs-ls-globstar-'));
  try {
    fs.mkdirSync(path.join(tmp, 'sub', 'd1'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'sub', 'd1', 'file'), 'x');
    fs.writeFileSync(path.join(tmp, 'sub', 'top'), 'x');
    process.chdir(tmp);

    const result = shell.ls('sub/**');
    t.falsy(shell.error());
    t.is(result.code, 0);
    t.true(result.includes('sub/d1/file'));
    t.true(result.every(f => f.startsWith('sub/')));
    t.false(result.includes('file'));
    t.false(result.includes('top'));
  } finally {
    process.chdir(CWD);
    shell.rm('-rf', tmp);
  }
});
