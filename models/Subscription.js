const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
    planName: { type: String, required: true }, // snapshot
    pricePerWeek: { type: Number, required: true }, // snapshot
    selectedMeals: [
      {
        meal: { type: mongoose.Schema.Types.ObjectId, ref: 'Meal' },
        name: String,
        sizeLabel: String,
      },
    ],
    deliveryAddress: { type: String, default: '' },
    status: { type: String, enum: ['active', 'paused', 'cancelled'], default: 'active' },
    startDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);
