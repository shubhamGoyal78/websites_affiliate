import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { initDatabase, getDatabase } from './database.js';

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(bodyParser.json());
app.use(cookieParser());

// Initialize database
let db;
initDatabase().then(database => {
  db = database;
  console.log('Database initialized');
}).catch(err => {
  console.error('Failed to initialize database:', err);
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Auth endpoints
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check if user exists
    const existingUser = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const result = await db.run(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)',
      [email, passwordHash]
    );

    const token = jwt.sign({ id: result.lastID, email }, JWT_SECRET, { expiresIn: '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({ user: { id: result.lastID, email }, token });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({ user: { id: user.id, email: user.email }, token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await db.get('SELECT id, email, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Me error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Categories endpoints
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await db.all(
      'SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order'
    );
    res.json(categories);
  } catch (error) {
    console.error('Categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

app.get('/api/categories/:slug', async (req, res) => {
  try {
    const category = await db.get('SELECT * FROM categories WHERE slug = ?', [req.params.slug]);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json(category);
  } catch (error) {
    console.error('Category error:', error);
    res.status(500).json({ error: 'Failed to fetch category' });
  }
});

// Products endpoints
app.get('/api/products', async (req, res) => {
  try {
    const { category, subcategory, brand, status, sort, limit = 50 } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    if (subcategory) {
      query += ' AND subcategory = ?';
      params.push(subcategory);
    }
    if (brand) {
      query += ' AND brand = ?';
      params.push(brand);
    }
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    // Sorting
    if (sort === '-created_date') {
      query += ' ORDER BY created_at DESC';
    } else if (sort === '-rating') {
      query += ' ORDER BY rating DESC';
    } else if (sort === 'price_value') {
      query += ' ORDER BY price_value ASC';
    } else if (sort === '-price_value') {
      query += ' ORDER BY price_value DESC';
    } else if (sort === '-click_count') {
      query += ' ORDER BY click_count DESC';
    } else if (sort === '-is_top_pick') {
      query += ' ORDER BY is_top_pick DESC, rating DESC';
    } else {
      query += ' ORDER BY created_at DESC';
    }

    query += ' LIMIT ?';
    params.push(parseInt(limit));

    const products = await db.all(query, params);
    res.json(products);
  } catch (error) {
    console.error('Products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.get('/api/products/:slug', async (req, res) => {
  try {
    const product = await db.get('SELECT * FROM products WHERE slug = ?', [req.params.slug]);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('Product error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

app.patch('/api/products/:id/click', async (req, res) => {
  try {
    await db.run('UPDATE products SET click_count = click_count + 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Click error:', error);
    res.status(500).json({ error: 'Failed to update click count' });
  }
});

// Blog Posts endpoints
app.get('/api/blog-posts', async (req, res) => {
  try {
    const { status, sort, limit = 50 } = req.query;
    let query = 'SELECT * FROM blog_posts WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (sort === '-publish_date') {
      query += ' ORDER BY publish_date DESC';
    } else {
      query += ' ORDER BY publish_date DESC';
    }

    query += ' LIMIT ?';
    params.push(parseInt(limit));

    const posts = await db.all(query, params);
    res.json(posts);
  } catch (error) {
    console.error('Blog posts error:', error);
    res.status(500).json({ error: 'Failed to fetch blog posts' });
  }
});

app.get('/api/blog-posts/:slug', async (req, res) => {
  try {
    const post = await db.get('SELECT * FROM blog_posts WHERE slug = ?', [req.params.slug]);
    if (!post) {
      return res.status(404).json({ error: 'Blog post not found' });
    }
    res.json(post);
  } catch (error) {
    console.error('Blog post error:', error);
    res.status(500).json({ error: 'Failed to fetch blog post' });
  }
});

// Site Settings endpoint
app.get('/api/site-settings', async (req, res) => {
  try {
    const settings = await db.get('SELECT * FROM site_settings LIMIT 1');
    res.json(settings || {});
  } catch (error) {
    console.error('Site settings error:', error);
    res.status(500).json({ error: 'Failed to fetch site settings' });
  }
});

// Affiliate Programs endpoint
app.get('/api/affiliate-programs', async (req, res) => {
  try {
    const programs = await db.all(
      'SELECT * FROM affiliate_programs WHERE is_active = 1 ORDER BY display_order'
    );
    res.json(programs);
  } catch (error) {
    console.error('Affiliate programs error:', error);
    res.status(500).json({ error: 'Failed to fetch affiliate programs' });
  }
});

// Search endpoint
app.get('/api/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json([]);
    }

    const term = `%${q.trim().toLowerCase()}%`;
    const products = await db.all(
      `SELECT * FROM products WHERE status = 'published' AND (
        title LIKE ? OR brand LIKE ? OR best_for LIKE ?
      ) ORDER BY click_count DESC LIMIT 50`,
      [term, term, term]
    );
    res.json(products);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
