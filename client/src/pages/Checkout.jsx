import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        shipping_address: address,
        items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      };
      const { data } = await api.post('/orders', payload);
      clearCart();
      navigate('/orders', { state: { justPlaced: data.id } });
    } catch (err) {
      setError(err.response?.data?.error || 'Could not place order.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60, maxWidth: 520 }}>
      <h1 style={{ fontSize: 28, marginBottom: 24 }}>Checkout</h1>

      <div className="card" style={{ padding: 16, marginBottom: 24 }}>
        {items.map((item) => (
          <div key={item.id} style={styles.summaryRow}>
            <span>{item.name} × {item.quantity}</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>
              ${(Number(item.price) * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}
        <div style={{ ...styles.summaryRow, borderTop: '1px solid var(--line)', paddingTop: 10, marginTop: 6, fontWeight: 600 }}>
          <span>Total</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>${totalPrice.toFixed(2)}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Shipping address</label>
          <textarea
            required
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, city, state, ZIP"
          />
        </div>
        {error && <p className="error-text">{error}</p>}
        <button className="btn" type="submit" disabled={submitting} style={{ width: '100%' }}>
          {submitting ? 'Placing order…' : `Place order — $${totalPrice.toFixed(2)}`}
        </button>
      </form>
    </div>
  );
}

const styles = {
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 14,
    padding: '4px 0',
  },
};
