const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ['Starters', 'Mains', 'Bowls', 'Sides', 'Drinks', 'Desserts'],
    },
    image: { type: String, default: '' },
    tags: [{ type: String }], // e.g. 'vegan', 'gluten-free', 'chef-pick'
    available: { type: Boolean, default: true },
    order: { type: Number, default: 0 }, // controls display order within a category
  },
  { timestamps: true }
);

module.exports = mongoose.model('MenuItem', menuItemSchema);
