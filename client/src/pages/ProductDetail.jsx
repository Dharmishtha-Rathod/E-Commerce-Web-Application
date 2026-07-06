import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch(() => setError('Product not found.'));
  }, [id]);

  if (error) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <p className="error-text">{error}</p>
        <button className="btn btn-outline btn-sm" onClick={() => navigate('/')}>
          Back to catalog
        </button>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <p style={{ color: 'var(--muted)' }}>Loading…</p>
      </div>
    );
  }

  function handleAdd() {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <div style={styles.layout}>
        <div style={styles.imageWrap}>
          <img src={product.image_url} alt={product.name} style={styles.image} />
        </div>

        <div>
          <div style={styles.category}>{product.category}</div>
          <h1 style={styles.title}>{product.name}</h1>
          <p style={styles.price}>${Number(product.price).toFixed(2)}</p>
          <p style={styles.description}>{product.description}</p>

          <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20 }}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Currently out of stock'}
          </p>

          {product.stock > 0 && (
            <div style={styles.addRow}>
              <input
                type="number"
                min={1}
                max={product.stock}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value))))
                }
                style={styles.qtyInput}
              />
              <button className="btn" onClick={handleAdd}>
                {added ? 'Added ✓' : 'Add to cart'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 48,
  },
  imageWrap: {
    aspectRatio: '4 / 3',
    background: '#efe9dd',
    borderRadius: 3,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  category: {
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: 'var(--muted)',
  },
  title: {
    fontSize: 32,
    margin: '8px 0 12px',
  },
  price: {
    fontFamily: 'var(--font-mono)',
    fontSize: 22,
    margin: '0 0 16px',
  },
  description: {
    color: '#4a463f',
    lineHeight: 1.6,
  },
  addRow: {
    display: 'flex',
    gap: 10,
  },
  qtyInput: {
    width: 70,
    border: '1px solid var(--line)',
    borderRadius: 3,
    padding: '10px 12px',
  },
};
