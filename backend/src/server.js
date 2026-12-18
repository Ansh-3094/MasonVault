import mongoose from 'mongoose';
import { createApp } from './app.js';
import { loadConfig } from './config.js';

async function startServer() {
  const config = loadConfig();
  mongoose.connection.on('connected', () => console.info('MongoDB connected.'));
  mongoose.connection.on('error', (error) => console.error('MongoDB connection error:', error.message));
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });

  const app = createApp(config);
  const server = app.listen(config.port, () => {
    console.info(`Backend API listening on port ${config.port}.`);
  });

  async function shutdown(signal) {
    console.info(`${signal} received; shutting down.`);
    server.close(async (error) => {
      if (error) {
        console.error('HTTP server shutdown failed:', error);
        process.exitCode = 1;
      }
      await mongoose.disconnect();
    });
  }

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
  console.error(`Server startup failed: ${error.message}`);
  process.exitCode = 1;
});
