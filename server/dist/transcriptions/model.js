import mongoose, { Schema } from 'mongoose';
const TranscriptionSchema = new Schema({
    audioUrl: { type: String, required: true, index: true },
    transcription: { type: String, default: null, index: true },
    status: { type: String, enum: ['queued', 'processing', 'completed', 'failed'], default: 'queued', index: true },
    provider: { type: String, enum: ['mock', 'azure'], default: 'mock', index: true },
    error: { type: String, default: null }
}, { timestamps: true });
TranscriptionSchema.index({ createdAt: -1 });
TranscriptionSchema.index({ transcription: 'text' });
export const Transcription = mongoose.models.Transcription || mongoose.model('Transcription', TranscriptionSchema);
