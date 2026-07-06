const pool = require('../config/db');

// POST /api/orders  (authenticated) - checkout
// body: { items: [{ product_id, quantity }], shipping_address }
async function createOrder(req, res) {
  const client = await pool.connect();
  try {
    const { items, shipping_address } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item.' });
    }
    if (!shipping_address) {
      return res.status(400).json({ error: 'Shipping address is required.' });
    }

    await client.query('BEGIN');

    let totalAmount = 0;
    const lineItems = [];

    // Validate stock and lock rows for update to prevent overselling
    for (const item of items) {
      const { product_id, quantity } = item;
      if (!product_id || !quantity || quantity < 1) {
        throw { status: 400, message: 'Each item needs a valid product_id and quantity.' };
      }

      const productResult = await client.query(
        'SELECT * FROM products WHERE id = $1 FOR UPDATE',
        [product_id]
      );

      if (productResult.rows.length === 0) {
        throw { status: 404, message: `Product ${product_id} not found.` };
      }

      const product = productResult.rows[0];

      if (product.stock < quantity) {
        throw { status: 400, message: `Not enough stock for "${product.name}". Only ${product.stock} left.` };
      }

      const lineTotal = Number(product.price) * quantity;
      totalAmount += lineTotal;

      lineItems.push({
        product_id: product.id,
        product_name: product.name,
        unit_price: product.price,
        quantity,
      });

      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [quantity, product.id]);
    }

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, status, shipping_address)
       VALUES ($1, $2, 'pending', $3) RETURNING *`,
      [req.user.id, totalAmount.toFixed(2), shipping_address]
    );
    const order = orderResult.rows[0];

    for (const li of lineItems) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, li.product_id, li.product_name, li.unit_price, li.quantity]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({ ...order, items: lineItems });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Create order error:', err);
    res.status(500).json({ error: 'Could not place order.' });
  } finally {
    client.release();
  }
}

// GET /api/orders/my (authenticated) - current user's order history
async function getMyOrders(req, res) {
  try {
    const ordersResult = await pool.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );

    const orders = await attachItems(ordersResult.rows);
    res.json(orders);
  } catch (err) {
    console.error('Get my orders error:', err);
    res.status(500).json({ error: 'Could not fetch your orders.' });
  }
}

// GET /api/orders (admin only) - all orders
async function getAllOrders(req, res) {
  try {
    const ordersResult = await pool.query(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC`
    );

    const orders = await attachItems(ordersResult.rows);
    res.json(orders);
  } catch (err) {
    console.error('Get all orders error:', err);
    res.status(500).json({ error: 'Could not fetch orders.' });
  }
}

// PUT /api/orders/:id/status (admin only)
async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const result = await pool.query(
      'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update order status error:', err);
    res.status(500).json({ error: 'Could not update order status.' });
  }
}

// Helper: attach line items to a list of orders
async function attachItems(orders) {
  if (orders.length === 0) return [];
  const orderIds = orders.map((o) => o.id);
  const itemsResult = await pool.query(
    'SELECT * FROM order_items WHERE order_id = ANY($1::int[])',
    [orderIds]
  );

  return orders.map((order) => ({
    ...order,
    items: itemsResult.rows.filter((item) => item.order_id === order.id),
  }));
}

module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus };
