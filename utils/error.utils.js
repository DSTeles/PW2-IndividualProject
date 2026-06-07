export const missingFieldsValidationError = (missingFields) => {
    const err = new Error("Missing required field");
    err.status = 400;
    err.errors = missingFields.map(field => ({ [field]: [`${field} is required`] }));
    return err;
}

const createError = (status, message, errors) => {
    const err = new Error(message);
    err.status = status;
    if (errors) err.errors = errors;
    return err;
};

export const badRequestError = (message = "Bad Request", errors = []) =>
    createError(400, message, errors);

export const unauthorizedError = (message = "Unauthorized", errors = []) =>
    createError(401, message, errors);

export const forbiddenError = (message = "Forbidden", errors = []) =>
    createError(403, message, errors);

export const validationError = (validationErrors) => {
    const err = new Error("Validation error");
    err.status = 400;
    err.errors = validationErrors;
    return err;
};

// conflict errors (e.g. duplicate email)
export const conflictError = (message) => {
    const err = new Error(message);
    err.status = 409;
    return err;
}

// unexpected errors
export const genericError = (message = "Internal Server Error") => {
    const err = new Error(message);
    err.status = 500;
    return err;
}

// not found errors
export const notFoundError = (message = "Not Found") => {
    const err = new Error(message);
    err.status = 404;
    return err;
};

const normalizeError = (error) => {
    if (!error) return genericError();

    if (error.status) return error;

    // Mongoose validation error → convert to YOUR format
    if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors || {}).map(err => ({
            [err.path || 'field']: [`${err.message}`]
        }));

        return validationError(errors);
    }

    // Duplicate key error
    if (error.code === 11000) {
        const field = Object.keys(error.keyValue || {})[0];

        const err = new Error(`${field} already exists`);
        err.status = 409;
        err.errors = [{ [field]: [`${field} already exists`] }];

        return err;
    }

    // Cast error (invalid ObjectId)
    if (error.name === 'CastError') {
        const err = new Error(`Invalid ${error.path}`);
        err.status = 400;
        err.errors = [{ [error.path]: [`Invalid value: ${error.value}`] }];
        return err;
    }

    // fallback
    const err = new Error(error.message || 'Internal Server Error');
    err.status = 500;

    return err;
};

export const errorHandler = (err, req, res, next) => {
    const error = normalizeError(err);

    const response = {
        success: false,
        msg: error.message
    };

    if (error.errors) {
        response.errors = error.errors;
    }

    if (process.env.NODE_ENV !== 'production' && error.stack) {
        response.stack = error.stack;
    }

    res.status(error.status || 500).json(response);
};