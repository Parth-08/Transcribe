Transcribe Service (Express + TypeScript + MongoDB)

Minimal API that accepts an audio file URL, performs a mocked transcription (with optional Azure Speech integration), stores results in MongoDB, and serves a small frontend UI for testing and viewing transcriptions.

Features
- POST /api/transcriptions to enqueue transcription (mock or Azure)
- GET /api/transcriptions with search, status filter, and date range
- GET /api/transcriptions/:id to fetch a single transcription
- GET /api/transcriptions/stats/daily for simple daily counts
- GET /api/transcriptions/:id/stream Server-Sent Events for realtime status updates
- Static frontend at `/` for quick testing

Getting Started
Prerequisites
- Node.js 18+
- MongoDB running locally or a cloud URI

Setup
1. Install dependencies:
   npm install
2. Configure environment variables (create `.env` in project root):
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/transcribe
   AZURE_SPEECH_KEY=
   AZURE_SPEECH_REGION=
3. Start in development (auto-reload):
   npm run dev
4. Open the frontend UI:
   - Navigate to http://localhost:3000 and try a public audio URL with provider mock or azure.

Build + Run
   npm run build
   npm start

API
- POST /api/transcriptions
  - body: { "audioUrl": "https://...", "provider": "mock" | "azure" }
  - returns: 202 with created job
- GET /api/transcriptions?status=&q=&from=&to=&limit=
- GET /api/transcriptions/:id
- GET /api/transcriptions/stats/daily?days=7
- GET /api/transcriptions/:id/stream (SSE)

MongoDB Queries
- Text search on transcript via $text and text index
- Filter by status and createdAt range (from, to)
- Aggregation pipeline groups by date for daily stats

Azure Speech Integration
- Placeholder function transcribeWithAzure in src/utils/azureSpeech.ts.
- If AZURE_SPEECH_KEY and AZURE_SPEECH_REGION are not present, it falls back to a placeholder string.
- To integrate fully, replace the placeholder with microsoft-cognitiveservices-speech-sdk or Azure REST.

Scalability Design Notes
- Use a job queue (BullMQ/SQS) to offload long-running transcriptions.
- Horizontal scale API behind a load balancer; shared MongoDB Atlas cluster.
- Store audio in blob storage (Azure Blob/S3); process via worker pods.
- For realtime updates, prefer WebSocket or SSE; publish job events via Redis or a message bus.
- Add retries and dead-letter queues for flaky providers.
- Add metrics (Prometheus), tracing (OpenTelemetry), and structured logs.

Optional Realtime / Workflow
- SSE endpoint included. For production, consider a workflow engine (Temporal, Durable Functions) for multi-step pipelines.

License
MIT


