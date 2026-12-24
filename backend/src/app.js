import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import authRoutes from './routes/auth.routes.js';
import equipmentRoutes from './routes/equipment.routes.js';
import { ApiError } from './utils/ApiError.js';

const app = express();

// The API runs behind nginx in Docker, so trust a single proxy hop in production.
app.set('trust proxy', env.nodeEnv === 'production' ? 1 : 0);
app.disable('x-powered-by');

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.clientOrigins.includes(origin.replace(/\/$/, ''))) {
        return callback(null, true);
      }

      return callback(new ApiError(403, 'Origin is not allowed by CORS.'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Socket-Id'],
  }),
);

app.use(express.json({ limit: '100kb' }));

if (env.nodeEnv !== 'test') {
  if (env.nodeEnv === 'production') {
    app.use(morgan('combined'));
  } else {
    // Plain, colour-free request log so it reads cleanly in any terminal.
    app.use(
      morgan((tokens, req, res) =>
        [
          '[api]',
          tokens.method(req, res),
          tokens.url(req, res),
          tokens.status(req, res),
          '-',
          tokens['response-time'](req, res),
          'ms',
        ].join(' '),
      ),
    );
  }
}

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'EyeROV Equipment Tracker API is running.',
    data: {
      status: 'ok',
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
      uptime: Math.round(process.uptime()),
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/equipment', equipmentRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
