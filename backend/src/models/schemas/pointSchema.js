const mongoose = require('mongoose');

const isValidCoordinates = (coordinates) =>
  Array.isArray(coordinates) &&
  coordinates.length === 2 &&
  coordinates.every(Number.isFinite) &&
  coordinates[0] >= -180 && coordinates[0] <= 180 &&
  coordinates[1] >= -90 && coordinates[1] <= 90;    

const pointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: isValidCoordinates,
        message: 'Coordonnées invalides : [longitude, latitude] attendus',
      },
    },
  },
  { _id: false }
);

module.exports = pointSchema;