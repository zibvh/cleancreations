const mongoose = require('mongoose');

// Each size has its own price/calories/macros since portion changes all of them.
const sizeSchema = new mongoose.Schema(
  {
    label: { type: String, required: true }, // e.g. "Regular", "Large", "Family (4)"
    price: { type: Number, required: true, min: 0 },
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, default: 0 }, // grams
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
  },
  { _id: false }
);

const mealSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '', trim: true },
    images: [{ type: String }],
    category: {
      type: String,
      required: true,
      enum: ['Breakfast', 'Bowls', 'Mains', 'Sides', 'Drinks', 'Desserts', 'Snacks'],
    },
    // Where this meal can be ordered: online delivery, in-store pickup, or both.
    menuType: {
      type: String,
      enum: ['online', 'in-store', 'both'],
      default: 'both',
    },
    allergens: [{ type: String }], // e.g. ['dairy', 'gluten', 'tree nuts']
    ingredients: [{ type: String }],
    sizes: { type: [sizeSchema], required: true, validate: (v) => v.length > 0 },
    tags: [{ type: String }], // e.g. 'vegan', 'chef-pick', 'subscription-eligible'
    subscriptionEligible: { type: Boolean, default: true },
    available: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Meal', mealSchema);
