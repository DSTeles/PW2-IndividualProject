import jwt from "jsonwebtoken";

const jwtSecret = process.env.JWT_SECRET || process.env.SECRET;

export const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ success: false, msg: "No token provided" });
        const [scheme, token] = authHeader.split(' ');
        if (scheme !== 'Bearer' || !token)
            return res.status(401).json({ success: false, msg: "Invalid token format" });
        const decoded = jwt.verify(token, jwtSecret);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === "TokenExpiredError")
            return res.status(401).json({ success: false, msg: "Token expired" });
        else if (error.name === "JsonWebTokenError")
            return res.status(401).json({ success: false, msg: "Invalid token" });
        else
            return res.status(401).json({ success: false, msg: "Error verifying token" });
    }
};

export const verifyAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, msg: 'Admin access required' });
    }
    next();
};

export const verifyAdminOrFunc = (req, res, next) => {
    if (!req.user || !['admin', 'func'].includes(req.user.role)) {
        return res.status(403).json({ success: false, msg: 'Admin or func access required' });
    }
    next();
};