import mongoose, { Schema, Document, Model } from 'mongoose';

export type TranscriptionStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface TranscriptionDoc extends Document {
  audioUrl: string;
  transcription: string | null;
  status: TranscriptionStatus;
  provider: 'mock' | 'azure';
  error: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const TranscriptionSchema = new Schema<TranscriptionDoc>(
  {
    audioUrl: { type: String, required: true, index: true },
    transcription: { type: String, default: null, index: true },
    status: { type: String, enum: ['queued', 'processing', 'completed', 'failed'], default: 'queued', index: true },
    provider: { type: String, enum: ['mock', 'azure'], default: 'mock', index: true },
    error: { type: String, default: null }
  },
  { timestamps: true }
);

TranscriptionSchema.index({ createdAt: -1 });
TranscriptionSchema.index({ transcription: 'text' });

export const Transcription: Model<TranscriptionDoc> =
  mongoose.models.Transcription || mongoose.model<TranscriptionDoc>('Transcription', TranscriptionSchema);


