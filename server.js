const express = require('express');
const path = require('path');
const session = require('express-session');
const connectDB = require('./config/db');
const Book = require('./models/Book');
const User = require('./models/User');
const { seedBooks } = require('./data/books');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 3000;

function getCart(req) {
  return req.session.cart || [];
}

function getCartSummary(cart) {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  return { count, total };
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'bookstore-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 8 }
  })
);

app.use((req, res, next) => {
  const cart = getCart(req);
  res.locals.user = req.session.user || null;
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  next();
});

app.get('/', async (req, res) => {
  try {
    const books = await Book.find().limit(4).sort({ createdAt: -1 });
    res.render('home', { title: 'Home', books });
  } catch (error) {
    res.status(500).send('Unable to load homepage.');
  }
});

app.get('/about', (req, res) => {
  res.render('about', { title: 'About Us' });
});

app.get('/contact', (req, res) => {
  res.render('contact', { title: 'Contact Us' });
});

app.get('/login', (req, res) => {
  res.render('login', { title: 'Login', error: null });
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.render('login', { title: 'Login', error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render('login', { title: 'Login', error: 'Invalid email or password.' });
    }

    req.session.user = {
      id: user._id,
      name: user.name,
      email: user.email
    };

    return res.redirect('/catalogue');
  } catch (error) {
    return res.render('login', { title: 'Login', error: 'Something went wrong. Please try again.' });
  }
});

app.get('/register', (req, res) => {
  res.render('register', { title: 'Register', error: null });
});

app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.render('register', { title: 'Register', error: 'All fields are required.' });
  }

  try {
    const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
    if (existingUser) {
      return res.render('register', { title: 'Register', error: 'User already exists. Please login.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hash
    });

    req.session.user = {
      id: user._id,
      name: user.name,
      email: user.email
    };

    return res.redirect('/catalogue');
  } catch (error) {
    return res.render('register', { title: 'Register', error: 'Registration failed. Please try again.' });
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

app.post('/cart/add/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.redirect('/catalogue');
    }

    const qty = Math.max(1, parseInt(req.body.qty || '1', 10) || 1);
    const cart = getCart(req);
    const index = cart.findIndex(item => item.id === book._id.toString());

    if (index >= 0) {
      cart[index].qty += qty;
    } else {
      cart.push({ id: book._id.toString(), title: book.title, price: book.price, qty });
    }

    req.session.cart = cart;
    res.redirect(req.get('Referer') || '/catalogue');
  } catch (error) {
    res.redirect('/catalogue');
  }
});

app.post('/cart/remove/:id', (req, res) => {
  const cart = getCart(req).filter(item => item.id !== req.params.id);
  req.session.cart = cart;
  res.redirect('/cart');
});

app.get('/cart', (req, res) => {
  const cart = getCart(req);
  const summary = getCartSummary(cart);
  res.render('cart', { title: 'Your Cart', cart, summary });
});

app.get('/checkout', (req, res) => {
  const cart = getCart(req);
  if (!cart.length) {
    return res.redirect('/cart');
  }

  const summary = getCartSummary(cart);
  res.render('checkout', { title: 'Checkout', cart, summary, error: null, order: null });
});

app.post('/checkout', (req, res) => {
  const cart = getCart(req);
  if (!cart.length) {
    return res.redirect('/cart');
  }

  const { name, email, address } = req.body;
  if (!name || !email || !address) {
    const summary = getCartSummary(cart);
    return res.render('checkout', {
      title: 'Checkout',
      cart,
      summary,
      error: 'Please complete all checkout fields.',
      order: null
    });
  }

  const summary = getCartSummary(cart);
  const order = {
    id: Date.now(),
    customer: { name, email, address },
    items: cart,
    total: summary.total,
    date: new Date().toLocaleString()
  };

  req.session.order = order;
  req.session.cart = [];
  res.redirect('/checkout-success');
});

app.get('/checkout-success', (req, res) => {
  const order = req.session.order;
  if (!order) {
    return res.redirect('/catalogue');
  }

  res.render('checkout-success', { title: 'Order Placed', order });
});

app.get('/catalogue', async (req, res) => {
  try {
    const books = await Book.find().sort({ title: 1 });
    res.render('catalogue', { title: 'Catalogue', books });
  } catch (error) {
    res.status(500).send('Unable to load catalogue.');
  }
});

app.use((req, res) => {
  res.status(404).send('Page not found.');
});

async function startServer() {
  try {
    await connectDB();
    await seedBooks();
    app.listen(PORT, () => {
      console.log(`Book store app running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start the server:', error.message);
    process.exit(1);
  }
}

startServer();
