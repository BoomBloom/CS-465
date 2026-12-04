const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips');

// GET /api/trips - list all trips; POST /api/trips - create a new trip
router
    .route('/trips')
    .get(tripsController.tripsList)
    .post(tripsController.tripsAddTrip);

// GET, PUT, DELETE /api/trips/:tripCode - retrieve, update, or delete a single trip by code
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(tripsController.tripsUpdateTrip)
    .delete(tripsController.tripsDeleteTrip);

module.exports = router;
