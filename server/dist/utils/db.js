import mongoose from 'mongoose';
let hasConnected = false;
export async function connectToDatabase() {
    if (hasConnected)
        return;
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/transcribe';
    await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 10000
    });
    hasConnected = true;
}
