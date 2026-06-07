import Comment from '../models/comments.model.js';
import Occurrence from '../models/occurrences.model.js';

export const newComment = async (req, res, next) => {
    try {
        const { id } = req.params; // occurrence id
        const { content } = req.body;

        const userId = req.user && req.user.sub;
        if (!userId) {
            return res.status(401).json({ success: false, msg: 'Not authenticated' });
        }

        // 1. ensure occurrence exists
        const occurrence = await Occurrence.findById(id);
        if (!occurrence) {
            return res.status(404).json({ success: false, msg: 'Occurrence not found' });
        }

        // 2. create comment linked to occurrence + user
        const comment = await Comment.create({
            occurrence: id,
            user: userId,
            content
        });

        // 3. attach comment to occurrence
        occurrence.comments.push(comment._id);
        await occurrence.save();

        res.status(201).json({ success: true, msg: 'Comment added successfully' });

    } catch (error) {
        return next(error);
    }
};

export const getCommentById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const comment = await Comment.findById(id)
            .populate('user', 'name email')
            .populate('occurrence', 'title zone');

        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }

        res.json(comment);

    } catch (error) {
        next(error);
    }
};

export const getAllComments = async (req, res, next) => {
    try {
        console.log("QUERY:", req.query);
console.log("FILTER:", query);
        const { flagged } = req.query;

        const query = {};

        // filter by flagged if provided
        if (flagged !== undefined) {
            query.flagged = flagged === 'true';
        }

        const comments = await Comment.find(query)
            .populate('user', 'name email')
            .populate('occurrence', 'title zone status')
            .sort({ createdAt: -1 });

        res.json({
            count: comments.length,
            data: comments
        });

    } catch (error) {
        next(error);
    }
};


export const flagComment = async (req, res, next) => {
    try {
        const { id } = req.params; // comment id
        const userId = req.user?.sub;
        const userRole = req.user?.role;

        if (!userId) {
            return res.status(401).json({ success: false, msg: 'Not authenticated' });
        }

        const comment = await Comment.findById(id);
        if (!comment) {
            return res.status(404).json({ success: false, msg: 'Comment not found' });
        }

        // get occurrence to check ownership
        const occurrence = await Occurrence.findById(comment.occurrence);
        if (!occurrence) {
            return res.status(404).json({ success: false, msg: 'Occurrence not found' });
        }

        // permission check
        const isAdmin = userRole === 'admin';
        const isFunc = userRole === 'func';
        const isOwner = occurrence.user.toString() === userId;

        if (!isAdmin && !isFunc && !isOwner) {
            return res.status(403).json({
                success: false,
                msg: 'Not allowed to flag this comment'
            });
        }

        // toggle or set flagged
        comment.flagged = true;
        await comment.save();

        res.json({
            success: true,
            msg: 'Comment flagged successfully'
        });

    } catch (error) {
        next(error);
    }
};