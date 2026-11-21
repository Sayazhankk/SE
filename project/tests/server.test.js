const http = require('http');
const path = require('path');
const { server, resolveRequestPath } = require('../index');

const ROOT = path.resolve(__dirname, '..');

describe('resolveRequestPath', () => {
  test('maps / to index.html', () => {
    expect(resolveRequestPath('/', ROOT)).toBe(path.join(ROOT, 'index.html'));
  });

  test('ignores the query string', () => {
    expect(resolveRequestPath('/?a=1', ROOT)).toBe(path.join(ROOT, 'index.html'));
  });

  test('serves files inside the project', () => {
    expect(resolveRequestPath('/src/calculator.js', ROOT)).toBe(
      path.join(ROOT, 'src', 'calculator.js')
    );
  });

  test('rejects ../ traversal', () => {
    expect(resolveRequestPath('/../outside.txt', ROOT)).toBeNull();
  });

  test('rejects encoded traversal', () => {
    expect(resolveRequestPath('/%2e%2e/outside.txt', ROOT)).toBeNull();
    expect(resolveRequestPath('/..%2foutside.txt', ROOT)).toBeNull();
  });

  test('rejects dotfiles and dot folders', () => {
    expect(resolveRequestPath('/.gitignore', ROOT)).toBeNull();
    expect(resolveRequestPath('/.bolt/config.json', ROOT)).toBeNull();
  });
});

function get(port, requestPath) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: '127.0.0.1', port, path: requestPath }, (res) => {
        res.resume();
        res.on('end', () => resolve(res.statusCode));
      })
      .on('error', reject);
  });
}

describe('static server over HTTP', () => {
  let port;

  beforeAll((done) => {
    server.listen(0, '127.0.0.1', () => {
      port = server.address().port;
      done();
    });
  });

  afterAll((done) => {
    server.close(done);
  });

  test('serves the index page', async () => {
    expect(await get(port, '/')).toBe(200);
  });

  test('refuses dotfiles', async () => {
    expect(await get(port, '/.gitignore')).toBe(403);
  });

  test('refuses path traversal', async () => {
    expect(await get(port, '/../package.json')).toBe(403);
  });
});