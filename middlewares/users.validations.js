export const validateUser = (req, res, next) => {
    const { name, email, password} = req.body

    if(!name || !email || !password) {
        const error = new Error('Name, email and password are required');
        error.status = 400;
        throw error;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
        const error = new Error('Invalid email format');
        error.status = 400;
        throw error;
    }

    if (password && password.length < 8) {
        const error = new Error('Password must be at least 8 characters long');
        error.status = 400;
        throw error;
    }

    next();
}