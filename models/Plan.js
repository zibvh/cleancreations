const mongoose = require('mongoose');

const planSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // e.g. "5 Meals / Week"
    mealsPerWeek: { type: Number, required: true, min: 1 },
    pricePerWeek: { type: Number, required: true, min: 0 },
    description: { type: String, default: '' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Plan', planSchema);
