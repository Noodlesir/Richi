const { spawn } = require('node:child_process');

const server = spawn(process.execPath, ['tests/server.cjs'], {
  stdio: 'inherit',
  env: { ...process.env, TEST_SERVER_PORT: '4173' },
});

const playwrightCli = require.resolve('@playwright/test/cli');
const test = spawn(process.execPath, [playwrightCli, 'test', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, RICHI_TEST_SERVER: '1' },
});

const stopServer = () => {
  if (!server.killed) server.kill();
};

test.once('close', (code, signal) => {
  stopServer();
  process.exit(code ?? (signal ? 1 : 0));
});

process.once('SIGINT', () => {
  test.kill('SIGINT');
  stopServer();
});
