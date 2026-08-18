const Book = require('../models/Book');

const sampleBooks = [
  {
    title: 'The Midnight Library',
    author: 'Matt Haig',
    category: 'Fiction',
    price: 499,
    description: 'A captivating novel about choices, regret, and second chances.',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    stock: 12
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Self Help',
    price: 599,
    description: 'Practical strategies for building better habits and improving life.',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    stock: 18
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Technology',
    price: 699,
    description: 'A classic guide to writing clean, maintainable, and professional code.',
    image: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    stock: 8
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    category: 'Philosophy',
    price: 450,
    description: 'A story of dreams, destiny, and the courage to follow your purpose.',
    image: 'https://images.unsplash.com/photo-1526243741027-444d633d7365?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    stock: 15
  },
  {
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    category: 'Classic',
    price: 420,
    description: 'A timeless romance and social comedy rich with wit and insight.',
    image: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=900&q=80',
    rating: 4.5,
    stock: 11
  },
  {
    title: 'Ikigai',
    author: 'Héctor García',
    category: 'Lifestyle',
    price: 550,
    description: 'A practical philosophy for leading a happier and more meaningful life.',
    image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    stock: 20
  }
];

async function seedBooks() {
  const count = await Book.countDocuments();
  if (count === 0) {
    await Book.insertMany(sampleBooks);
    console.log('Sample books inserted successfully');
  }
}

module.exports = { sampleBooks, seedBooks };
