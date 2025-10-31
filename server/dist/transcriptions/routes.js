import { Router } from 'express';
import { z } from 'zod';
import { Transcription } from './model.js';
import { enqueueMockTranscription, enqueueAzureTranscription } from './service.js';
const router = Router();
const createSchema = z.object({
    audioUrl: z.string().url(),
    provider: z.enum(['mock', 'azure']).optional().default('mock')
});
router.post('/', async (req, res) => {
    const parse = createSchema.safeParse(req.body);
    if (!parse.success) {
        return res.status(400).json({ error: parse.error.flatten() });
    }
    const { audioUrl, provider } = parse.data;
    const doc = await Transcription.create({ audioUrl, status: 'queued', transcription: null, provider, error: null });
    // Fire-and-forget processing
    if (provider === 'azure') {
        enqueueAzureTranscription(doc.id).catch(() => { });
    }
    else {
        enqueueMockTranscription(doc.id).catch(() => { });
    }
    // Return only the MongoDB record's _id as requested
    return res.status(202).json({ _id: doc.id });
});
router.get('/', async (req, res) => {
    const { status, q, limit, from, to } = req.query;
    const query = {};
    if (status)
        query.status = status;
    if (q)
        query.$text = { $search: q };
    if (from || to) {
        query.createdAt = {};
        if (from)
            query.createdAt.$gte = new Date(from);
        if (to)
            query.createdAt.$lte = new Date(to);
    }
    const lim = Math.min(Number(limit || 50), 200);
    const items = await Transcription.find(query).sort({ createdAt: -1 }).limit(lim).lean();
    res.json(items);
});
router.get('/stats/daily', async (req, res) => {
    const days = Math.min(Number(req.query.days || 7), 90);
    const start = new Date();
    start.setDate(start.getDate() - days + 1);
    const result = await Transcription.aggregate([
        { $match: { createdAt: { $gte: start } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
    ]);
    res.json(result);
});
router.get('/:id', async (req, res) => {
    const doc = await Transcription.findById(req.params.id).lean();
    if (!doc)
        return res.status(404).json({ error: 'Not found' });
    res.json(doc);
});
// Simple SSE stream for status updates
router.get('/:id/stream', async (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    let closed = false;
    req.on('close', () => { closed = true; });
    const id = req.params.id;
    async function send() {
        if (closed)
            return;
        const doc = await Transcription.findById(id).lean();
        if (!doc) {
            res.write(`event: error\n`);
            res.write(`data: ${JSON.stringify({ error: 'Not found' })}\n\n`);
            return res.end();
        }
        res.write(`data: ${JSON.stringify(doc)}\n\n`);
        if (doc.status === 'completed' || doc.status === 'failed') {
            return res.end();
        }
        setTimeout(send, 1000);
    }
    send().catch(() => res.end());
});
export default router;
