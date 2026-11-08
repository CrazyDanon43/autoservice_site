import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { migrate } from './db/migrate.js';
import { ensureSeedIfEmpty } from './db/seed.js';
import apiRoutes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors({ origin: config.clientOrigin, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

async function main() {
  await migrate();
  await ensureSeedIfEmpty();
  app.listen(config.port, () => {
    console.log('API запущен на порту ' + config.port);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
