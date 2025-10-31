import { Transcription } from './model.js';
import { transcribeWithAzure } from '../utils/azureSpeech.js';
export async function enqueueMockTranscription(id) {
    // Simulate processing time
    await Transcription.findByIdAndUpdate(id, { status: 'processing' });
    // Mock download step
    await new Promise((r) => setTimeout(r, 500));
    // Return fixed dummy transcription
    const transcription = 'transcribed text';
    await Transcription.findByIdAndUpdate(id, { status: 'completed', transcription });
}
export async function enqueueAzureTranscription(id) {
    await Transcription.findByIdAndUpdate(id, { status: 'processing' });
    try {
        const doc = await Transcription.findById(id);
        if (!doc)
            return;
        // In this mock, Azure path also returns the same dummy transcription
        const transcription = await transcribeWithAzure(doc.audioUrl);
        await Transcription.findByIdAndUpdate(id, { status: 'completed', transcription });
    }
    catch (err) {
        await Transcription.findByIdAndUpdate(id, { status: 'failed', error: err?.message || 'Azure transcription failed' });
    }
}
