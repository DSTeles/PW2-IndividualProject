import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
    occurrence: { type: mongoose.Schema.Types.ObjectId, ref: 'Occurrence', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    flagged: { type: Boolean, default: false }
}, {
    timestamps: {
        createdAt: true
    }
});

const Comment = mongoose.model("Comment", commentSchema);
export default Comment;
