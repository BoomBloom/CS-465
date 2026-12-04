const mongoose = require('mongoose');
const Trip = mongoose.model('trips');

const TRIP_FIELDS = ['code', 'name', 'length', 'start', 'resort', 'perPerson', 'image', 'description'];

const buildTripPayload = (body = {}) => {
    const payload = {};
    for (const field of TRIP_FIELDS) {
        if (body[field] !== undefined) {
            payload[field] = body[field];
        }
    }
    return payload;
};

const handleMutationError = (res, err) => {
    if (err?.name === 'ValidationError' || err?.name === 'CastError') {
        return res.status(400).json({ message: err.message, error: err });
    }
    if (err?.code === 11000) {
        return res.status(400).json({ message: 'A trip with that code already exists.', error: err });
    }
    return res.status(500).json(err);
};

/* GET /api/trips - List all trips */
const tripsList = async (req, res) => {
    try {
        const trips = await Trip.find({}).exec();
        if (!trips || trips.length === 0) {
            return res.status(404).json({ message: 'No trips found in database' });
        }
        return res.status(200).json(trips);
    } catch (err) {
        return res.status(500).json(err);
    }
};

/* GET /api/trips/:tripCode - Retrieve a trip by unique code using Mongoose find() */
const tripsFindByCode = async (req, res) => {
    try {
        const trips = await Trip.find({ 'code': req.params.tripCode }).exec();
        if (!trips || trips.length === 0) {
            return res.status(404).json({ message: `Trip not found with code: ${req.params.tripCode}` });
        }
        return res.status(200).json(trips);
    } catch (err) {
        return res.status(500).json(err);
    }
};

/* POST /api/trips - Create a new trip */
const tripsAddTrip = async (req, res) => {
    try {
        const newTrip = await Trip.create(buildTripPayload(req.body));
        return res.status(201).json(newTrip);
    } catch (err) {
        return handleMutationError(res, err);
    }
};

/* PUT /api/trips/:tripCode - Update an existing trip by code */
const tripsUpdateTrip = async (req, res) => {
    try {
        const updatedTrip = await Trip.findOneAndUpdate(
            { 'code': req.params.tripCode },
            buildTripPayload(req.body),
            { new: true, runValidators: true }
        ).exec();

        if (!updatedTrip) {
            return res.status(404).json({ message: `Trip not found with code: ${req.params.tripCode}` });
        }
        return res.status(200).json(updatedTrip);
    } catch (err) {
        return handleMutationError(res, err);
    }
};

/* DELETE /api/trips/:tripCode - Delete a trip by code */
const tripsDeleteTrip = async (req, res) => {
    try {
        const deletedTrip = await Trip.findOneAndDelete({ 'code': req.params.tripCode }).exec();
        if (!deletedTrip) {
            return res.status(404).json({ message: `Trip not found with code: ${req.params.tripCode}` });
        }
        return res.status(200).json({
            message: `Trip ${req.params.tripCode} deleted successfully`,
            trip: deletedTrip
        });
    } catch (err) {
        return res.status(500).json(err);
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip,
    tripsDeleteTrip
};
