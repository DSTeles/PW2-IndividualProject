import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin', 'func'], default: 'user' },
    active: { type: Boolean, default: true }
}, {
    timestamps: {
        createdAt: true,
        updatedAt: true
    }
});

const User = mongoose.model("User", userSchema);
export default User;
