import mongoose from 'mongoose';

const procedureSchema = new mongoose.Schema({
    description: { type: String, required: true },
    zone: { type: String, required: true },
    expectedDate: { type: Date, required: false },
    solvedDate: { type: Date, required: false }
}, {
    timestamps: {
        createdAt: true,
        updatedAt: true
    }
});

const Procedure = mongoose.model("Procedure", procedureSchema);
export default Procedure;
