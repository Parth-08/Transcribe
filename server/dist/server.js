import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectToDatabase } from './utils/db.js';
import transcriptionsRouter from './transcriptions/routes.js';
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
// Static frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');
app.use(express.static(publicDir));
app.use('/api/transcriptions', transcriptionsRouter);
app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});
const port = Number(process.env.PORT || 3000);
async function start() {
    await connectToDatabase();
    app.listen(port, () => {
        // eslint-disable-next-line no-console
        console.log(`Server listening on http://localhost:${port}`);
    });
}
start().catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Failed to start server', err);
    process.exit(1);
});
