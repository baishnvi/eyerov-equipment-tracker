import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

let io = null;

function socketCorsOrigin(origin, callback) {
  if (!origin || env.clientOrigins.includes(origin)) {
    return callback(null, true);
  }

  return callback(new Error('Origin is not allowed by CORS.'));
}

/**
 * Attaches a Socket.IO server to the HTTP server and authenticates every
 * handshake with the same JWT used by the REST API.
 */
export function initSocket(httpServer) {
  if (io) {
    return io;
  }

  io = new Server(httpServer, {
    serveClient: false,
    pingInterval: 10000,
    pingTimeout: 20000,
    cors: {
      origin: socketCorsOrigin,
      methods: ['GET', 'POST'],
    },
  });

  io.use(async (socket, next) => {
    const reject = () => {
      const error = new Error('Unauthorized');
      error.data = { code: 'AUTH_REQUIRED' };
      return next(error);
    };

    try {
      const authToken = socket.handshake.auth?.token;
      const authorization = socket.handshake.headers?.authorization;
      const headerToken =
        typeof authorization === 'string' && authorization.startsWith('Bearer ')
          ? authorization.slice(7)
          : null;
      const token = authToken || headerToken;

      if (!token) {
        return reject();
      }

      const payload = jwt.verify(token, env.jwtSecret);

      if (!payload?.sub || !mongoose.isValidObjectId(payload.sub)) {
        return reject();
      }

      const user = await User.findById(payload.sub);

      if (!user) {
        return reject();
      }

      socket.user = { id: user.id, name: user.name, email: user.email };
      return next();
    } catch {
      return reject();
    }
  });

  io.on('connection', (socket) => {
    socket.emit('socket:ready', {
      message: 'Live connection established.',
      user: socket.user,
      connectedAt: new Date().toISOString(),
    });

    socket.on('disconnect', (reason) => {
      if (env.nodeEnv === 'development') {
        console.log(`[socket] ${socket.user?.email || 'unknown'} disconnected (${reason})`);
      }
    });
  });

  return io;
}

export function getIO() {
  return io;
}

export function closeSocket(callback) {
  if (!io) {
    callback?.();
    return;
  }

  const server = io;
  io = null;
  server.close(() => callback?.());
}
