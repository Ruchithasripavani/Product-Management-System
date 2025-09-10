const express = require('express');
const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/products
 * Query params:
 *  - page (default 1), limit (default 10), search, category, minPrice, maxPrice, sort (e.g. price, -price)
 */
router.get('/', asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Number(req.query.limit) || 10);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.minPrice) filter.price = { ...filter.price, $gte: Number(req.query.minPrice) };
  if (req.query.maxPrice) filter.price = { ...filter.price, $lte: Number(req.query.maxPrice) };

  const total = await Product.countDocuments(filter);
  const sort = req.query.sort || '-createdAt';
  const products = await Product.find(filter).sort(sort).skip(skip).limit(limit);

  res.json({ total, page, pages: Math.ceil(total / limit), products });
}));

// get single product
router.get('/:id', asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
}));

// create product (protected)
router.post('/', protect, asyncHandler(async (req, res) => {
  const { name, description, price, category, stock, sku } = req.body;
  if (!name || price === undefined) return res.status(400).json({ message: 'Name and price are required' });

  const product = new Product({
    name, description, price, category, stock, sku, createdBy: req.user._id
  });
  await product.save();
  res.status(201).json(product);
}));

// update product (protected)
router.put('/:id', protect, asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  // update fields if provided
  ['name','description','price','category','stock','sku'].forEach(field => {
    if (req.body[field] !== undefined) product[field] = req.body[field];
  });

  await product.save();
  res.json(product);
}));

// delete product (protected)
router.delete('/:id', protect, asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  await product.remove();
  res.json({ message: 'Product removed' });
}));

module.exports = router;
