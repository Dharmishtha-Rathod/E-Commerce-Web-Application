import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { items, updateQuantity, removeFromCart, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container" style={{ paddingTop: 60, textAlign: 'center' }}>
        <h1 style={{ fontSize: 26, marginBottom: 10 }}>Your cart is empty</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
          Add something from the catalog to get started.
        </p>
        <Link to="/" className="btn btn-sm">Browse catalog</Link>
      </div>
    );
  }

  function handleCheckout() {
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  }

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60, maxWidth: 720 }}>
      <h1 style={{ fontSize: 28, marginBottom: 24 }}>Your cart</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
        {items.map((item) => (
          <div key={item.id} className="card" style={styles.row}>
            <img src={item.image_url} alt={item.name} style={styles.thumb} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{item.name}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--muted)' }}>
                ${Number(item.price).toFixed(2)} each
              </div>
            </div>
            <input
              type="number"
              min={1}
              max={item.stock}
              value={item.quantity}
              onChange={(e) =>
                updateQuantity(item.id, Math.max(1, Math.min(item.stock, Number(e.target.value))))
              }
              style={styles.qtyInput}
            />
            <div style={styles.lineTotal}>${(Number(item.price) * item.quantity).toFixed(2)}</div>
            <button className="btn btn-outline btn-sm" onClick={() => removeFromCart(item.id)}>
              Remove
            </button>
          </div>
        ))}
      </div>

      <div style={styles.summary}>
        <span>Total</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 20 }}>${totalPrice.toFixed(2)}</span>
      </div>

      <button className="btn" style={{ width: '100%' }} onClick={handleCheckout}>
        Proceed to checkout
      </button>
    </div>
  );
}

const styles = {
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: 12,
  },
  thumb: {
    width: 56,
    height: 56,
    objectFit: 'cover',
    borderRadius: 3,
    flexShrink: 0,
  },
  qtyInput: {
    width: 56,
    border: '1px solid var(--line)',
    borderRadius: 3,
    padding: '6px 8px',
  },
  lineTotal: {
    fontFamily: 'var(--font-mono)',
    width: 70,
    textAlign: 'right',
  },
  summary: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid var(--line)',
    paddingTop: 16,
    marginBottom: 20,
  },
};
