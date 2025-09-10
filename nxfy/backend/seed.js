// Run once: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');

const run = async () => {
  try {
    await connectDB();
    await User.deleteMany();
    await Product.deleteMany();

    const admin = await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password123' });
    console.log('Admin created:', admin.email);

    const items = [
      { name: 'Product A', description: 'Awesome product A', price: 29.99, category: 'Electronics', stock: 50, sku: 'SKU-A' },
      { name: 'Product B', description: 'Nice product B', price: 15.00, category: 'Stationery', stock: 100, sku: 'SKU-B' },
      { name: 'Product C', description: 'Popular product C', price: 99.99, category: 'Home', stock: 20, sku: 'SKU-C' },
    ];

    for (const it of items) {
      it.createdBy = admin._id;
      await Product.create(it);
    }
    console.log('Seeded products');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

run();
