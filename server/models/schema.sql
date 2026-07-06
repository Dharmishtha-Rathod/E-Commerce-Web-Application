-- E-Commerce Database Schema (PostgreSQL)

DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    image_url VARCHAR(500),
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
    shipping_address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id),
    product_name VARCHAR(200) NOT NULL,   -- snapshot at time of order
    unit_price NUMERIC(10, 2) NOT NULL,   -- snapshot at time of order
    quantity INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_products_category ON products(category);

-- Seed data -------------------------------------------------------

-- Admin user: email admin@shop.com / password admin123
-- (hash generated with bcrypt, 10 rounds)
INSERT INTO users (name, email, password_hash, role) VALUES
('Store Admin', 'admin@shop.com', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8Q7A8xkGf.6UjB8jSU7GkA1sZbwn.O', 'admin');
-- NOTE: run `node server/scripts/hashPassword.js admin123` to regenerate this
-- hash if it does not match on your machine (bcrypt salts differ per install).

INSERT INTO products (name, description, price, stock, image_url, category) VALUES
('Wireless Headphones', 'Over-ear Bluetooth headphones with noise cancellation and 30-hour battery life.', 79.99, 50, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e', 'Electronics'),
('Mechanical Keyboard', 'Compact 75% mechanical keyboard with hot-swappable switches.', 129.00, 30, 'https://images.unsplash.com/photo-1595225476474-0b93a1c66c3a', 'Electronics'),
('Ceramic Coffee Mug', 'Hand-glazed 12oz ceramic mug, dishwasher and microwave safe.', 14.50, 200, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d', 'Home'),
('Canvas Backpack', 'Water-resistant canvas backpack with padded laptop sleeve.', 54.99, 75, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62', 'Accessories'),
('Running Shoes', 'Lightweight breathable running shoes with cushioned sole.', 89.99, 60, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff', 'Footwear'),
('Desk Lamp', 'Adjustable LED desk lamp with 3 brightness levels and USB charging port.', 34.99, 90, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c', 'Home'),
('Yoga Mat', 'Non-slip 6mm yoga mat with carrying strap.', 24.99, 120, 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2', 'Fitness'),
('Stainless Water Bottle', 'Insulated 24oz water bottle, keeps drinks cold for 24 hours.', 22.00, 150, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8', 'Accessories');
