const passport = require('passport');
const User = require('../models/user');

/**
 * POST /api/register - Registers a new user and returns a signed JWT.
 */
const register = async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'All fields required' });
    }

    try {
        const user = new User({ name, email });
        user.setPassword(password);
        await user.save();

        const token = user.generateJWT();
        return res.status(200).json({ token });
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({ message: 'An account with that email already exists.' });
        }
        return res.status(400).json({ message: err?.message || 'Unable to register user.', error: err });
    }
};

/**
 * POST /api/login - Authenticates an existing user via Passport local strategy and returns a signed JWT.
 */
const login = (req, res) => {
    if (!req.body?.email || !req.body?.password) {
        return res.status(400).json({ message: 'All fields required' });
    }

    passport.authenticate('local', (err, user, info) => {
        if (err) {
            return res.status(500).json({ message: err?.message || 'Authentication error.', error: err });
        }
        if (user) {
            const token = user.generateJWT();
            return res.status(200).json({ token });
        }
        return res.status(401).json(info || { message: 'Invalid email or password.' });
    })(req, res);
};

module.exports = {
    register,
    login
};
