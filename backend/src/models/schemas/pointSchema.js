const mongoose = require('mongoose');

const { isValidCoordinates } = require('../../utils/geojson');    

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