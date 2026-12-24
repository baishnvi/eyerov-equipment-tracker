#!/usr/bin/env node
/**
 * One-command local launcher for EyeROV Equipment Tracker.
 *
 * Run from the project root:
 *   npm run dev
 *
 * Starts the API (backend, `npm start`, http://localhost:5000) and the Vite
 * dev server (frontend, `npm run dev`, http://localhost:5173). If either is
 * already running, it is reused instead of failing with a port/Vite lock
 * error, so running the command twice is always safe. Press Ctrl+C to stop
 * everything it started.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API_PORT = Number(process.env.PORT) || 5000;
const WEB_PORT = 5173;
const API_ORIGIN = `http://localhost:${API_PORT}`;
const WEB_ORIGIN = `http://localhost:${WEB_PORT}`;
const API_HEALTH_URL = `${API_ORIGIN}/api/health`;
const API_SIGNATURE = 'EyeROV Equipment Tracker API';
const WEB_SIGNATURE = 'EyeROV Equipment Tracker';
const IS_WINDOWS = process.platform === 'win32';
const PREFIX = '[EyeROV]';

const children = [];
let shuttingDown = false;

const log = (message) => console.log(`${PREFIX} ${message}`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: '127.0.0.1', port });
    const finish = (open) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(800, () => finish(false));
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
  });
}

async function respondsWith(url, signature) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
    if (!response.ok) return false;
    return (await response.text()).includes(signature);
  } catch {
    return false;
  }
}

// A port may have just been opened by a server that is still booting, so give
// the HTTP probe a few short retries before declaring it a foreign process.
async function isOurApp(url, signature) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    if (await respondsWith(url, signature)) return true;
    await sleep(300);
  }
  return false;
}

function killTree(child) {
  if (!child || child.pid === undefined || child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  if (IS_WINDOWS) {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    return;
  }

  try {
    child.kill('SIGTERM');
  } catch {
    // Process already exited.
  }
}

function terminateChildren() {
  for (const { child } of children) {
    killTree(child);
  }
}

function stopAll(code) {
  if (shuttingDown) return;
  shuttingDown = true;
  terminateChildren();
  process.exit(code);
}

function handleInterrupt() {
  if (shuttingDown) return;
  shuttingDown = true;
  terminateChildren();
  console.log(`\n${PREFIX} Stopped.`);
  process.exit(0);
}

// Prefer running npm through Node itself. It avoids `shell: true` (and the
// DEP0190 deprecation warning Node prints for it on Windows) and works on every
// platform. Falls back to the npm executable if npm-cli.js cannot be located.
function resolveNpmScript(script) {
  const candidates = [
    process.env.npm_execpath,
    path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (candidate.endsWith('.js') && existsSync(candidate)) {
      return { command: process.execPath, args: [candidate, 'run', script], shell: false };
    }
  }

  return {
    command: IS_WINDOWS ? 'npm.cmd' : 'npm',
    args: ['run', script],
    shell: IS_WINDOWS,
  };
}

function startService(name, directory, script) {
  log(`Starting ${name}...`);
  const npm = resolveNpmScript(script);
  const child = spawn(npm.command, npm.args, {
    cwd: directory,
    stdio: 'inherit',
    shell: npm.shell,
    env: { ...process.env, npm_config_loglevel: 'warn' },
  });

  children.push({ name, child });

  child.on('error', (error) => {
    if (shuttingDown) return;
    console.error(`${PREFIX} Could not start ${name}: ${error.message}`);
    stopAll(1);
  });

  child.on('exit', (code, signal) => {
    if (shuttingDown) return;

    const intentional = signal === 'SIGINT' || signal === 'SIGTERM' || signal === 'SIGBREAK' || code === 0 || code === 130;
    if (intentional) {
      // The service was stopped by Ctrl+C in this console (or exited cleanly),
      // so shut the other service down quietly too.
      handleInterrupt();
      return;
    }

    const reason = signal ? `signal ${signal}` : `code ${code}`;
    console.error(`${PREFIX} ${name} stopped unexpectedly (${reason}).`);
    stopAll(code || 1);
  });
}

async function waitUntilReady(timeoutMs = 120000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline && !shuttingDown) {
    const [apiUp, webUp] = await Promise.all([
      respondsWith(API_HEALTH_URL, API_SIGNATURE),
      respondsWith(`${WEB_ORIGIN}/`, WEB_SIGNATURE),
    ]);

    if (apiUp && webUp) return true;
    await sleep(400);
  }

  return false;
}

async function main() {
  const [apiOpen, webOpen] = await Promise.all([isPortOpen(API_PORT), isPortOpen(WEB_PORT)]);

  const reuseApi = apiOpen && (await isOurApp(API_HEALTH_URL, API_SIGNATURE));
  if (apiOpen && !reuseApi) {
    console.error(`${PREFIX} Port ${API_PORT} is being used by another program.`);
    console.error(`${PREFIX} Close that program (or free the port), then run "npm run dev" again.`);
    process.exit(1);
  }

  const reuseWeb = webOpen && (await isOurApp(`${WEB_ORIGIN}/`, WEB_SIGNATURE));
  if (webOpen && !reuseWeb) {
    console.error(`${PREFIX} Port ${WEB_PORT} is being used by another program.`);
    console.error(`${PREFIX} Close that program (or free the port), then run "npm run dev" again.`);
    process.exit(1);
  }

  if (reuseApi && reuseWeb) {
    log('Project is already running - nothing new to start.');
    log(`Open ${WEB_ORIGIN} in your browser.`);
    log(`API health: ${API_HEALTH_URL}`);
    return;
  }

  if (reuseApi) {
    log(`API is already running at ${API_ORIGIN} - reusing it.`);
  } else {
    // Plain `npm start` (not `node --watch`) keeps the API stable and avoids
    // surprise restarts while the dev server runs.
    startService('API', path.join(ROOT, 'backend'), 'start');
  }

  if (reuseWeb) {
    log(`Web app is already running at ${WEB_ORIGIN} - reusing it.`);
  } else {
    startService('Web app', path.join(ROOT, 'frontend'), 'dev');
  }

  const ready = await waitUntilReady();
  if (shuttingDown) return;

  if (!ready) {
    console.error(`${PREFIX} Timed out waiting for the API and web app to start.`);
    stopAll(1);
    return;
  }

  console.log('');
  log(`Ready - open ${WEB_ORIGIN}`);
  log(`API health: ${API_HEALTH_URL}`);
  log('Press Ctrl+C to stop.');
}

process.on('SIGINT', handleInterrupt);
process.on('SIGTERM', handleInterrupt);
if (IS_WINDOWS) {
  process.on('SIGBREAK', handleInterrupt);
}
process.on('exit', () => {
  if (!shuttingDown) {
    terminateChildren();
  }
});

main().catch((error) => {
  console.error(`${PREFIX} ${error.message}`);
  stopAll(1);
});
