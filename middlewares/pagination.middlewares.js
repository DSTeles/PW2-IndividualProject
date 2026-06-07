import * as errorUtils from '../utils/error.utils.js';

export const validatePagination = (req, res, next) => {
    const { page = 1, limit = 10 } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const errors = [];

    if (!Number.isInteger(pageNumber) || pageNumber <= 0) {
        errors.push({
            page: ["Page must be a positive integer"]
        });
    }

    if (!Number.isInteger(limitNumber) || limitNumber <= 0) {
        errors.push({
            limit: ["Limit must be a positive integer"]
        });
    }

    if (errors.length > 0) {
        return next(errorUtils.validationError(errors));
    }

    const skip = (pageNumber - 1) * limitNumber;

    req.pagination = {
        page: pageNumber,
        limit: limitNumber,
        skip
    };

    next();
};