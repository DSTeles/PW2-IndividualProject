import * as errorUtils from "../utils/error.utils.js";
import Occurrence from "../models/occurrences.model.js";
import Comments from "../models/comments.model.js";
import Procedure from "../models/procedures.model.js";

export const newOccurrence = async (req, res, next) => {
    try {
        const { title, description, zone, category, lat, lon } = req.body;

        // require authentication
        const userId = req.user && req.user.sub;
        if (!userId) return res.status(401).json({ success: false, msg: 'Not authenticated' });

        const created = await Occurrence.create({ title, description, zone, category, lat, lon, user: userId });
        res.status(201).json("Occurrence created successfully");
      } catch (error) {
        if (error.name === "ValidationError") {
            return next(errorUtils.validationError(error.message));
        }

        return next(error);
    }
};

export const getAllOccurrences = async (req, res, next) => {
    try {
        const { title, zone, status } = req.query;
        const { page, limit, skip } = req.pagination;

        const query = {};

        // Search by title (optional)
        if (title) {
            const escapedTitle = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.title = { $regex: escapedTitle, $options: 'i' };
        }

        // Filter by zone (optional)
        if (zone) {
            query.zone = zone;
        }

        // Filter by status (optional)
        if (status) {
            const allowedStatuses = ['submitted', 'analyzing', 'in progress', 'completed', 'rejected'];

            if (allowedStatuses.includes(status)) {
                query.status = status;
            }
        }

        const occurrences = await Occurrence.find(query)
            .populate('user', 'name email')
            .populate('comments')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalOccurrences = await Occurrence.countDocuments(query);
        const totalPages = Math.ceil(totalOccurrences / limit);

        const data = occurrences.map(occ => ({
            ...occ.toJSON(),
            links: {
                self: { href: `/occurrences/${occ._id}`, method: 'GET' },
                update: { href: `/occurrences/${occ._id}`, method: 'PATCH' },
                delete: { href: `/occurrences/${occ._id}`, method: 'DELETE' }
            }
        }));

        res.json({
            pagination: {
                totalOccurrences,
                totalPages,
                currentPage: page
            },
            data,
            links: {
                create: { href: '/occurrences', method: 'POST' },

                ...(page < totalPages && {
                    next: {
                        href: `/occurrences?page=${page + 1}&limit=${limit}`,
                        method: 'GET'
                    }
                }),

                ...(page > 1 && {
                    prev: {
                        href: `/occurrences?page=${page - 1}&limit=${limit}`,
                        method: 'GET'
                    }
                })
            }
        });

    } catch (error) {
        next(error);
    }
};
 
export const getOccurrenceById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const occurrence = await Occurrence.findById(id)
            .populate('user', 'name email')
            .populate('comments')
            .populate('procedure');

        if (!occurrence) {
            return res.status(404).json({ msg: 'Occurrence not found' });
        }

        res.json(occurrence);

    } catch (error) {
        next(error);
    }
};

export const addProcedureToOccurrence = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { description, zone, expectedDate, solvedDate } = req.body;

        if (!description || !zone) {
            return res.status(400).json({
                success: false,
                msg: 'description and zone are required to create a procedure'
            });
        }

        const occurrence = await Occurrence.findById(id);
        if (!occurrence) {
            return res.status(404).json({
                success: false,
                msg: 'Occurrence not found'
            });
        }

        const procedure = await Procedure.create({ description, zone, expectedDate, solvedDate });
        occurrence.procedure.push(procedure._id);
        await occurrence.save();

        res.status(201).json({
            success: true,
            msg: 'Procedure added to occurrence',
            procedure
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return next(errorUtils.validationError(error.message));
        }
        next(error);
    }
};

export const deleteOccurrence = async (req, res, next) => {
    try {
        const { id } = req.params;

        const occurrence = await Occurrence.findById(id);

        if (!occurrence) {
            return res.status(404).json({
                success: false,
                msg: 'Occurrence not found'
            });
        }

        // Admin can delete anything
        if (req.user.role !== 'admin') {
            if (occurrence.user.toString() !== req.user.sub) {
                return res.status(403).json({
                    success: false,
                    msg: 'Not authorized to delete this occurrence'
                });
            }

            if (occurrence.status !== 'submitted') {
                return res.status(403).json({
                    success: false,
                    msg: `Cannot delete occurrence with status '${occurrence.status}'`
                });
            }
        }

        await occurrence.deleteOne();

        res.status(200).json({
            success: true,
            msg: 'Occurrence deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};

export const updateOccurrence = async (req, res, next) => {
    try {
        const { id } = req.params;

        const occurrence = await Occurrence.findById(id);

        if (!occurrence) {
            return res.status(404).json({
                success: false,
                msg: 'Occurrence not found'
            });
        }

        // allow admin OR owner
        if (req.user.role !== 'admin') {
            if (occurrence.user.toString() !== req.user.sub) {
                return res.status(403).json({
                    success: false,
                    msg: 'Not authorized to update this occurrence'
                });
            }

            if (occurrence.status !== 'submitted') {
                return res.status(403).json({
                    success: false,
                    msg: `Cannot update occurrence with status '${occurrence.status}'`
                });
            }
        }

        const { title, description, zone, category, lat, lon, status, priority } = req.body;

        const updateData = {};

        if (title) updateData.title = title;
        if (description) updateData.description = description;
        if (zone) updateData.zone = zone;
        if (category !== undefined) updateData.category = category;
        if (lat !== undefined) updateData.lat = lat;
        if (lon !== undefined) updateData.lon = lon;

        // status is allowed (important for admin workflow)
        if (status) {
            const allowedStatuses = ['submitted', 'analyzing', 'in progress', 'completed', 'rejected'];
            if (allowedStatuses.includes(status)) {
                updateData.status = status;
            }
        }

        if (priority !== undefined) {
            if (req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    msg: 'Only admins can update priority'
                });
            }

            const allowedPriorities = ['low', 'medium', 'high', 'not set'];
            if (allowedPriorities.includes(priority)) {
                updateData.priority = priority;
            } else {
                return res.status(400).json({
                    success: false,
                    msg: `Invalid priority. Allowed values: ${allowedPriorities.join(', ')}`
                });
            }
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                msg: 'No valid fields provided for update'
            });
        }

        const updated = await Occurrence.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        )
        .populate('user', 'name email')
        .populate('comments');

        res.json({
            success: true,
            msg: 'Occurrence updated successfully'
        });

    } catch (error) {
        next(error);
    }
};