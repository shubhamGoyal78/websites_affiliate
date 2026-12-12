import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', 'data', 'app.db');

export async function initDatabase() {
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await db.exec('PRAGMA foreign_keys = ON');

  // Users table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Categories table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      icon TEXT,
      parent_category TEXT,
      display_order INTEGER DEFAULT 0,
      is_active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Affiliate Programs table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS affiliate_programs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      logo_url TEXT,
      tracking_url TEXT,
      display_order INTEGER DEFAULT 0,
      is_active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Products table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      brand TEXT,
      category TEXT NOT NULL,
      subcategory TEXT,
      program_slugs TEXT,
      price_value REAL,
      price_currency TEXT DEFAULT 'INR',
      discount_percent INTEGER,
      rating REAL DEFAULT 0,
      review_count INTEGER DEFAULT 0,
      image_url TEXT,
      product_url TEXT,
      affiliate_url TEXT,
      best_for TEXT,
      tags TEXT,
      is_featured BOOLEAN DEFAULT 0,
      is_trending BOOLEAN DEFAULT 0,
      is_top_pick BOOLEAN DEFAULT 0,
      status TEXT DEFAULT 'published',
      click_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category) REFERENCES categories(slug)
    )
  `);

  // Blog Posts table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS blog_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      excerpt TEXT,
      content TEXT,
      author TEXT,
      featured_image TEXT,
      status TEXT DEFAULT 'published',
      publish_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Site Settings table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      site_name TEXT DEFAULT 'Pickwise',
      logo_url TEXT,
      tagline TEXT,
      disclosure_text TEXT,
      contact_email TEXT,
      footer_text TEXT,
      instagram_url TEXT,
      youtube_url TEXT,
      x_url TEXT,
      facebook_url TEXT,
      analytics_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Insert default site settings if none exist
  const settingsCount = await db.get('SELECT COUNT(*) as count FROM site_settings');
  if (settingsCount.count === 0) {
    await db.run(`
      INSERT INTO site_settings (site_name, tagline, disclosure_text, contact_email)
      VALUES ('Pickwise', 'Curated buys for Indian shoppers',
              'As an Amazon Associate and affiliate partner, we earn from qualifying purchases.',
              'hello@pickwise.in')
    `);
  }

  // Insert sample categories if none exist
  const categoryCount = await db.get('SELECT COUNT(*) as count FROM categories');
  if (categoryCount.count === 0) {
    const sampleCategories = [
      { name: 'Tech', slug: 'tech', description: 'Gadgets and electronics', display_order: 1 },
      { name: 'Kitchen', slug: 'kitchen', description: 'Kitchen appliances and tools', display_order: 2 },
      { name: 'Home', slug: 'home', description: 'Home decor and furniture', display_order: 3 },
      { name: 'Beauty', slug: 'beauty', description: 'Beauty and personal care', display_order: 4 },
      { name: 'Fashion', slug: 'fashion', description: 'Clothing and accessories', display_order: 5 },
      { name: 'Fitness', slug: 'fitness', description: 'Fitness equipment and gear', display_order: 6 },
    ];
    for (const cat of sampleCategories) {
      await db.run(
        'INSERT INTO categories (name, slug, description, display_order) VALUES (?, ?, ?, ?)',
        [cat.name, cat.slug, cat.description, cat.display_order]
      );
    }
  }

  // Insert sample affiliate programs if none exist
  const programCount = await db.get('SELECT COUNT(*) as count FROM affiliate_programs');
  if (programCount.count === 0) {
    const samplePrograms = [
      { name: 'Amazon', slug: 'amazon', display_order: 1 },
      { name: 'Flipkart', slug: 'flipkart', display_order: 2 },
      { name: 'Myntra', slug: 'myntra', display_order: 3 },
      { name: 'CRED', slug: 'cred', display_order: 4 },
    ];
    for (const prog of samplePrograms) {
      await db.run(
        'INSERT INTO affiliate_programs (name, slug, display_order) VALUES (?, ?, ?)',
        [prog.name, prog.slug, prog.display_order]
      );
    }
  }

  // Insert sample products if none exist
  const productCount = await db.get('SELECT COUNT(*) as count FROM products');
  if (productCount.count === 0) {
    const sampleProducts = [
      {
        title: 'Wireless Earbuds Pro',
        slug: 'wireless-earbuds-pro',
        description: 'High-quality wireless earbuds with noise cancellation',
        brand: 'Sony',
        category: 'tech',
        price_value: 4999,
        rating: 4.5,
        review_count: 120,
        is_featured: true,
        is_trending: true,
        status: 'published'
      },
      {
        title: 'Air Fryer 5L',
        slug: 'air-fryer-5l',
        description: 'Healthy cooking with minimal oil',
        brand: 'Philips',
        category: 'kitchen',
        price_value: 8999,
        rating: 4.3,
        review_count: 85,
        is_featured: true,
        status: 'published'
      },
      {
        title: 'Running Shoes',
        slug: 'running-shoes',
        description: 'Comfortable running shoes for daily use',
        brand: 'Nike',
        category: 'fitness',
        price_value: 6499,
        rating: 4.7,
        review_count: 200,
        is_trending: true,
        status: 'published'
      },
      {
        title: 'Face Serum Vitamin C',
        slug: 'face-serum-vitamin-c',
        description: 'Brightening face serum with Vitamin C',
        brand: 'The Ordinary',
        category: 'beauty',
        price_value: 899,
        rating: 4.4,
        review_count: 150,
        status: 'published'
      },
    ];
    for (const prod of sampleProducts) {
      await db.run(
        `INSERT INTO products (title, slug, description, brand, category, price_value, rating, review_count, is_featured, is_trending, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [prod.title, prod.slug, prod.description, prod.brand, prod.category, prod.price_value, prod.rating, prod.review_count, prod.is_featured ? 1 : 0, prod.is_trending ? 1 : 0, prod.status]
      );
    }
  }

  // Insert sample blog posts if none exist
  const postCount = await db.get('SELECT COUNT(*) as count FROM blog_posts');
  if (postCount.count === 0) {
    const samplePosts = [
      {
        title: 'Best Wireless Earbuds Under ₹5000',
        slug: 'best-wireless-earbuds-under-5000',
        excerpt: 'We tested the top wireless earbuds in India and here are our top picks.',
        content: 'Detailed comparison of wireless earbuds...',
        author: 'Pickwise Team',
        status: 'published'
      },
      {
        title: 'Kitchen Essentials for Indian Cooking',
        slug: 'kitchen-essentials-indian-cooking',
        excerpt: 'Must-have kitchen tools for every Indian home.',
        content: 'Guide to kitchen essentials...',
        author: 'Pickwise Team',
        status: 'published'
      },
    ];
    for (const post of samplePosts) {
      await db.run(
        `INSERT INTO blog_posts (title, slug, excerpt, content, author, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [post.title, post.slug, post.excerpt, post.content, post.author, post.status]
      );
    }
  }

  return db;
}

export async function getDatabase() {
  return await open({
    filename: dbPath,
    driver: sqlite3.Database
  });
}
