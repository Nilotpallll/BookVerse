const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  author: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: 'https://images.unsplash.com/...'
  },
  rating: {
    type: Number,
    default: 4.5,
    min: 0,
    max: 5
  },
  stock: {
    type: Number,
    default: 10,
    min: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Book', bookSchema);
