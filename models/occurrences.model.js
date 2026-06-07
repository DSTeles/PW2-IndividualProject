import mongoose from 'mongoose';

const occurrenceSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    zone: { type: String, required: true },
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
        type: String,
        enum: ['submitted', 'analyzing', 'in progress', 'completed', 'rejected'],
        default: 'submitted',
        required: true
    },
    comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
    procedure: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Procedure' }],
    priority: { type: String, enum: ['low', 'medium', 'high', 'not set'], default: 'not set' },
    category: { type: String, enum: ['litter', 'lighting', 'noise', 'accessibility', 'safety', 'other'], default: 'other', required: true }
}, {
    timestamps: {
        createdAt: true,
        updatedAt: true
    }
});

const Occurrence = mongoose.model("Occurrence", occurrenceSchema);
export default Occurrence;
