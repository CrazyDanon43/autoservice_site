import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { migrate } from './db/migrate.js';
import { ensureSeedIfEmpty } from './db/seed.js';
import apiRoutes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { startBot } from './bot/index.js';

const app = express();

const allowedOrigins = config.clientOrigin
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

async function main() {
  await migrate();
  await ensureSeedIfEmpty();
  startBot();
  app.listen(config.port, () => {
    console.log('API запущен на порту ' + config.port);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
