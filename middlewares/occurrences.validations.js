export const validateOccurrence = (req, res, next) => {

    const { title, description, zone, category, lat, lon, status } = req.body;

    // validates if all required fields are filled
    if (!title || !description || !zone || lat === undefined || lon === undefined) {
        const error = new Error('Missing required fields: title, description, zone, lat, lon');
        error.status = 400;
        throw error;
    }

    if (category !== undefined) {
        const allowedCategories = ['litter', 'lighting', 'noise', 'accessibility', 'safety', 'other'];
        if (!allowedCategories.includes(category)) {
            const error = new Error(
                'Invalid category. Allowed values: litter, lighting, noise, accessibility, safety, other'
            );
            error.status = 400;
            throw error;
        }
    }

    // validates status ONLY if provided (optional field now)
    if (status) {
        const allowedStatuses = ['submitted', 'analyzing', 'in progress', 'completed', 'rejected'];

        if (!allowedStatuses.includes(status)) {
            const error = new Error(
                'Invalid status. Allowed values: submitted, analyzing, in progress, completed, rejected'
            );
            error.status = 400;
            throw error;
        }
    }

    // validates coordinates
    const latNum = Number(lat);
    if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90) {
        const error = new Error(
            'Latitude must be a number between -90 and 90'
        );
        error.status = 400;
        throw error;
    }

    const lonNum = Number(lon);
    if (!Number.isFinite(lonNum) || lonNum < -180 || lonNum > 180) {
        const error = new Error(
            'Longitude must be a number between -180 and 180'
        );
        error.status = 400;
        throw error;
    }

    // normalize numeric values for downstream handlers
    req.body.lat = latNum;
    req.body.lon = lonNum;

    next();
};