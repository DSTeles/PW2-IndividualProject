import express from "express";
import 'dotenv/config';
import mongoose from 'mongoose';
import usersRoutes from './routes/users.routes.js';
import occurrencesRoutes from './routes/occurrences.routes.js';
import commentsRoutes from './routes/comments.routes.js';
import { errorHandler, notFoundError } from './utils/error.utils.js';
const app = express();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';

app.use(express.json());
app.use('/users', usersRoutes);
app.use('/occurrences', occurrencesRoutes);
app.use('/comments', commentsRoutes);

app.use((req, res, next) => next(notFoundError('Resource not found')));
app.use(errorHandler);

try {
    const uri = `mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASSWORD}@${process.env.MONGO_CLUSTER}/${process.env.MONGO_DB}`;
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");
} catch (error) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
}

app.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}/`);
});