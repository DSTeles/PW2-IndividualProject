import User from "../models/users.model.js"
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as errorUtils from "../utils/error.utils.js";
import Comment from "../models/comments.model.js";
import Occurrence from "../models/occurrences.model.js";

// done
export const createUser = async (req, res, next) => {
    try {
        const {name, email, password} = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({name, email, password: hashedPassword});
        return res.status(201).json("User created successfully");
    } catch (error) {
        next(error);
    }
}

// done
export const getAllUsers = async (req, res, next) => {
    try {
        const { name } = req.query;
        const { page, limit, skip } = req.pagination;

        const query = {};

        if (name) {
            const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.name = { $regex: escapedName, $options: 'i' };
        }

        const users = await User.find(query)
            .select('name email role active')
            .skip(skip)
            .limit(limit);

        const totalUsers = await User.countDocuments(query);

        const totalPages = Math.ceil(totalUsers / limit);

        const usersList = users.map(user => ({
            ...user.toJSON(),
            links: {
                update: { href: `/users/${user._id}`, method: "PATCH" },
                suspend: { href: `/users/${user._id}/suspend`, method: "PATCH" }
            }
        }));

        res.json({
            pagination: {
                totalUsers,
                totalPages,
                currentPage: page
            },
            data: usersList,
            links: {
                create: { href: '/users', method: 'POST' },
                ...(page < totalPages && {
                    next: {
                        href: `/users?page=${page + 1}&limit=${limit}`,
                        method: 'GET'
                    }
                }),
                ...(page > 1 && {
                    prev: {
                        href: `/users?page=${page - 1}&limit=${limit}`,
                        method: 'GET'
                    }
                })
            }
        });

    } catch (error) {
        next(error);
    }
};

// done
export const getCurrentUser = async (req, res, next) => {
    try {
        const userId = req.user && req.user.sub;
        if (!userId) return res.status(401).json({ success: false, msg: 'Not authenticated' });

        const user = await User.findById(userId).select('name email role active');
        if (!user) return res.status(404).json({ success: false, msg: 'User not found' });

        res.json(user);
    } catch (error) {
        next(error);
    }
};

// user
export const updateMyUser = async (req, res, next) => {
    try {
        const userId = req.user.sub;
        const { name, email, password } = req.body;

        const updateData = {};

        if (name) updateData.name = name;
        if (email) updateData.email = email;

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                msg: 'No fields provided for update'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        res.json({
            success: true,
            message: 'User updated successfully',
        });

    } catch (error) {
        next(error);
    }
};

// admin only
export const updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, email, password, role, active } = req.body;

        const updateData = {};

        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (typeof active === 'boolean') updateData.active = active;
        if (role) updateData.role = role;

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                msg: 'No fields provided for update'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!updatedUser) {
            return next(errorUtils.notFoundError('User not found'));
        }

        res.json({
            success: true,
            message: 'User updated successfully',
        });

    } catch (error) {
        next(error);
    }
};

// done
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, msg: "Email and password are required" });
        }
        const user = await User.findOne({ email });
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({ success: false, msg: "Invalid email or password" });
        }
        const jwtSecret = process.env.JWT_SECRET || process.env.SECRET;
        if (!jwtSecret) return next(errorUtils.genericError('JWT secret not configured'));

        const refreshSecret = process.env.REFRESH_TOKEN_SECRET || jwtSecret;

        const accessToken = jwt.sign({ sub: user._id, role: user.role }, jwtSecret, { expiresIn: '15m' });
        const refreshToken = jwt.sign({ sub: user._id }, refreshSecret, { expiresIn: '7d' });

        res.json({ accessToken, refreshToken });
    } catch (error) {
        next(error);
    }
};

export const refreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) return res.status(400).json({ success: false, msg: 'refreshToken is required' });

        const jwtSecret = process.env.JWT_SECRET || process.env.SECRET;
        if (!jwtSecret) return next(errorUtils.genericError('JWT secret not configured'));

        const refreshSecret = process.env.REFRESH_TOKEN_SECRET || jwtSecret;

        let payload;
        try {
            payload = jwt.verify(refreshToken, refreshSecret);
        } catch (err) {
            return res.status(401).json({ success: false, msg: 'Invalid refresh token' });
        }

        const newAccessToken = jwt.sign({ sub: payload.sub }, jwtSecret, { expiresIn: '15m' });
        res.json({ accessToken: newAccessToken });
    } catch (error) {
        next(error);
    }
};

// get user comments
export const getUserComments = async (req, res, next) => {
    try {
        const { id } = req.params;

        const comments = await Comment.find({ user: id })
            .populate('occurrence', 'title zone')
            .sort({ createdAt: -1 });

        res.json({
            count: comments.length,
            data: comments
        });

    } catch (error) {
        next(error);
    }
};

// get current user comments
export const getMyComments = async (req, res, next) => {
    try {
        const userId = req.user.sub;

        const comments = await Comment.find({ user: userId })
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

export const getMyOccurrences = async (req, res, next) => {
    try {
        const userId = req.user.sub;

        const occurrences = await Occurrence.find({ user: userId })
            .populate('status')
            .populate('comments')
            .sort({ createdAt: -1 });

        res.json({
            count: occurrences.length,
            data: occurrences
        });

    } catch (error) {
        next(error);
    }
};