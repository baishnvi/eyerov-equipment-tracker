import http from 'node:http';
import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { closeSocket, initSocket } from './sockets/index.js';

const httpServer = http.createServer(app);
initSocket(httpServer);

let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  console.log(`[server] ${signal} received. Closing connections...`);

  const forceExit = setTimeout(() => {
    console.error('[server] Graceful shutdown timed out. Exiting.');
    process.exit(1);
  }, 10000);
  forceExit.unref();

  try {
    await new Promise((resolve) => closeSocket(resolve));
    await disconnectDatabase();
    clearTimeout(forceExit);
    process.exit(0);
  } catch (error) {
    console.error('[server] Error while shutting down:', error);
    process.exit(1);
  }
}

async function start() {
  try {
    await connectDatabase();

    httpServer.listen(env.port, () => {
      console.log(`[server] API and Socket.IO listening on http://localhost:${env.port}`);
      console.log(`[server] Allowed browser origins: ${env.clientOrigins.join(', ')}`);
    });
  } catch (error) {
    console.error(`[server] Failed to start: ${error.message}`);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('[server] Unhandled promise rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[server] Uncaught exception:', error);
  shutdown('uncaughtException');
});

start();
