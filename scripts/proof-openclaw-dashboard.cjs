const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const WebSocket = require('ws');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'openclaw-dashboard-proof-'));
const workspace = path.join(root, 'workspace');
const port = String(3600 + Math.floor(Math.random() * 1000));

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function hashDir(dir) {
  const hash = crypto.createHash('sha256');
  function walk(current) {
    for (const name of fs.readdirSync(current).sort()) {
      const file = path.join(current, name);
      const stat = fs.statSync(file);
      hash.update(path.relative(dir, file));
      if (stat.isDirectory()) walk(file);
      else hash.update(fs.readFileSync(file));
    }
  }
  walk(dir);
  return hash.digest('hex');
}

function getJson(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, { headers }, res => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => {
        try {
          assert.strictEqual(res.statusCode, 200);
          resolve({ body: JSON.parse(body), headers: res.headers });
        } catch (error) {
          reject(error);
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(8000, () => req.destroy(new Error('timeout')));
  });
}

async function waitForApi(url) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < 10000) {
    try {
      return await getJson(url);
    } catch (error) {
      lastError = error;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
  }
  throw lastError || new Error('API did not start');
}

function connectWebSocket(url, origin) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url, { origin });
    const timer = setTimeout(() => {
      ws.terminate();
      reject(new Error('WebSocket connection timeout'));
    }, 5000);
    ws.once('open', () => {
      clearTimeout(timer);
      resolve(ws);
    });
    ws.once('error', error => {
      clearTimeout(timer);
      reject(error);
    });
  });
}

function expectWebSocketRejected(url, origin) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url, { origin });
    const timer = setTimeout(() => {
      ws.terminate();
      reject(new Error('Untrusted WebSocket origin was not rejected in time'));
    }, 5000);
    ws.once('open', () => {
      clearTimeout(timer);
      ws.terminate();
      reject(new Error('Untrusted WebSocket origin connected'));
    });
    ws.once('unexpected-response', (_request, response) => {
      clearTimeout(timer);
      response.resume();
      try {
        assert.strictEqual(response.statusCode, 403);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
    ws.once('error', () => {
      // The rejection is asserted through the HTTP upgrade response above.
    });
  });
}

write(path.join(root, 'openclaw.json'), JSON.stringify({
  meta: { lastTouchedVersion: 'proof' },
  gateway: { port: 3456, mode: 'local', bind: '127.0.0.1' },
  agents: { defaults: { workspace, model: { primary: 'proof/model' }, models: { primary: true } } },
  channels: { chrome: { enabled: true, streamMode: 'events' } },
  plugins: { entries: { dashboard: { enabled: true } } }
}, null, 2));

write(path.join(root, 'cron', 'jobs.json'), JSON.stringify({
  jobs: [{
    id: 'daily-brief',
    name: 'Daily Brief',
    enabled: true,
    schedule: '0 9 * * *',
    payload: { message: 'Summarize today.' },
    state: { lastStatus: 'ok', lastRunAtMs: 1760000000000 }
  }]
}, null, 2));

write(path.join(root, 'logs', 'gateway.log'), '2026-06-18T09:00:00.000Z [gateway] ready\n');
write(path.join(workspace, 'KANBAN.md'), '# Board\n\n## Active\n- [ ] Verify dashboard\n\n## Backlog\n- Improve docs\n\n## Done\n- [x] Boot workspace\n\n最後更新: today\n');
write(path.join(workspace, 'IDENTITY.md'), 'Name: OpenClaw\nRole: Research deputy\n');
write(path.join(workspace, 'SOUL.md'), '**Truth**. Read-only proof first.\n');
write(path.join(workspace, 'MEMORY.md'), '## Lessons\n- Keep proof compact\n');
write(path.join(workspace, 'SOVEREIGN_PLAN.md'), '# Plan\n\n**終極目標**: reliable operators\n\n### Next\n- Ship proof\n');
write(path.join(workspace, 'STABILITY.md'), '## Gates\n- No public mutation without readback\n');
write(path.join(workspace, 'skills', 'daily-brief', 'SKILL.md'), '---\ndescription: compact daily operator brief\n---\n');

const beforeHash = hashDir(root);
const server = spawn(process.execPath, ['server.js'], {
  cwd: path.join(__dirname, '..'),
  env: { ...process.env, OPENCLAW_HOME: root, PORT: port, HOST: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'pipe']
});

let stderr = '';
server.stderr.on('data', chunk => { stderr += chunk.toString(); });

(async () => {
  try {
    const { body: data } = await waitForApi(`http://127.0.0.1:${port}/api/all`);
    assert.strictEqual(data.kanban.active.length, 1);
    assert.strictEqual(data.kanban.completed[0].done, true);
    assert.strictEqual(data.cron[0].state.lastStatus, 'ok');
    assert.strictEqual(data.config.gateway.port, 3456);
    assert.strictEqual(data.skills[0].name, 'daily-brief');
    assert.strictEqual(data.stability.sections[0].title, 'Gates');
    assert.strictEqual(hashDir(root), beforeHash);

    const untrustedOrigin = await getJson(
      `http://127.0.0.1:${port}/api/all`,
      { Origin: 'https://untrusted.example' }
    );
    assert.strictEqual(untrustedOrigin.headers['access-control-allow-origin'], undefined);

    const localOrigin = await getJson(
      `http://127.0.0.1:${port}/api/all`,
      { Origin: 'http://localhost:3457' }
    );
    assert.strictEqual(localOrigin.headers['access-control-allow-origin'], 'http://localhost:3457');

    const localWebSocket = await connectWebSocket(
      `ws://127.0.0.1:${port}/ws`,
      'http://localhost:3457'
    );
    localWebSocket.close();
    await expectWebSocketRejected(
      `ws://127.0.0.1:${port}/ws`,
      'https://untrusted.example'
    );

    console.log(JSON.stringify({
      status: 'pass',
      api: '/api/all',
      readOnly: true,
      networkBoundary: {
        host: '127.0.0.1',
        untrustedCorsOriginRejected: true,
        untrustedWebSocketOriginRejected: true
      },
      counts: {
        active: data.kanban.active.length,
        backlog: data.kanban.backlog.length,
        completed: data.kanban.completed.length,
        cron: data.cron.length,
        skills: data.skills.length
      },
      fixtureHash: beforeHash
    }));
  } catch (error) {
    console.error(stderr);
    console.error(error.stack || error.message);
    process.exitCode = 1;
  } finally {
    server.kill('SIGTERM');
    fs.rmSync(root, { recursive: true, force: true });
  }
})();
