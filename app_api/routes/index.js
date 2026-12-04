const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const tripsController = require('../controllers/trips');
const authController = require('../controllers/authentication');

/**
 * Middleware to validate Bearer JWT on protected administrative API routes.
 */
function authenticateJWT(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        return res.status(401).json({ message: 'Authorization header required.' });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
        return res.status(401).json({ message: 'Bearer token required.' });
    }

    const token = parts[1];
    jwt.verify(token, process.env.JWT_SECRET, (err, verified) => {
        if (err) {
            return res.status(401).json({ message: 'Token validation error.' });
        }
        req.auth = verified;
        return next();
    });
}

// Authentication routes
router.route('/register').post(authController.register);
router.route('/login').post(authController.login);

// GET /api/trips - list all trips; POST /api/trips - create a new trip (protected)
router
    .route('/trips')
    .get(tripsController.tripsList)
    .post(authenticateJWT, tripsController.tripsAddTrip);

// GET, PUT, DELETE /api/trips/:tripCode - retrieve, update (protected), or delete (protected) a single trip
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(authenticateJWT, tripsController.tripsUpdateTrip)
    .delete(authenticateJWT, tripsController.tripsDeleteTrip);

module.exports = router;
