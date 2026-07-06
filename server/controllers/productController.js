const pool = require('../config/db');

// GET /api/products?category=&search=
async function getProducts(req, res) {
  try {
    const { category, search } = req.query;
    const conditions = [];
    const values = [];

    if (category) {
      values.push(category);
      conditions.push(`category = $${values.length}`);
    }
    if (search) {
      values.push(`%${search}%`);
      conditions.push(`name ILIKE $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query(
      `SELECT * FROM products ${where} ORDER BY created_at DESC`,
      values
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ error: 'Could not fetch products.' });
  }
}

// GET /api/products/:id
async function getProductById(req, res) {
  try {
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get product error:', err);
    res.status(500).json({ error: 'Could not fetch product.' });
  }
}

// POST /api/products (admin only)
async function createProduct(req, res) {
  try {
    const { name, description, price, stock, image_url, category } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ error: 'Name and price are required.' });
    }
    if (price < 0 || (stock !== undefined && stock < 0)) {
      return res.status(400).json({ error: 'Price and stock cannot be negative.' });
    }

    const result = await pool.query(
      `INSERT INTO products (name, description, price, stock, image_url, category)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, description || null, price, stock || 0, image_url || null, category || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ error: 'Could not create product.' });
  }
}

// PUT /api/products/:id (admin only)
async function updateProduct(req, res) {
  try {
    const { name, description, price, stock, image_url, category } = req.body;
    const { id } = req.params;

    const existing = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const current = existing.rows[0];

    const result = await pool.query(
      `UPDATE products
       SET name = $1, description = $2, price = $3, stock = $4,
           image_url = $5, category = $6, updated_at = NOW()
       WHERE id = $7 RETURNING *`,
      [
        name ?? current.name,
        description ?? current.description,
        price ?? current.price,
        stock ?? current.stock,
        image_url ?? current.image_url,
        category ?? current.category,
        id,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ error: 'Could not update product.' });
  }
}

// DELETE /api/products/:id (admin only)
async function deleteProduct(req, res) {
  try {
    const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json({ message: 'Product deleted.', id: result.rows[0].id });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Could not delete product.' });
  }
}

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
