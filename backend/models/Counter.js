const mongoose = require('mongoose');

/**
 * Simple counter collection used to generate sequential, human-readable
 * Bug IDs (for example: BUG-0001, BUG-0002, ...).
 */
const counterSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
  },
  seq: {
    type: Number,
    default: 0,
  },
});

module.exports = mongoose.model('Counter', counterSchema);
