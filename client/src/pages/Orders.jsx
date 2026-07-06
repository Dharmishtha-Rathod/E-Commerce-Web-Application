import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    api
      .get('/orders/my')
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60, maxWidth: 720 }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>Your orders</h1>

      {location.state?.justPlaced && (
        <p style={{ color: 'var(--stamp-green)', fontSize: 14, marginBottom: 20 }}>
          Order #{location.state.justPlaced} placed successfully.
        </p>
      )}

      {loading && <p style={{ color: 'var(--muted)' }}>Loading…</p>}
      {!loading && orders.length === 0 && (
        <p style={{ color: 'var(--muted)' }}>You haven't placed any orders yet.</p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {orders.map((order) => (
          <div key={order.id} className="card" style={{ padding: 18 }}>
            <div style={styles.header}>
              <div>
                <div style={{ fontWeight: 600 }}>Order #{order.id}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {new Date(order.created_at).toLocaleDateString()} · {order.shipping_address}
                </div>
              </div>
              <span className={`status-pill status-${order.status}`}>{order.status}</span>
            </div>

            <div style={{ marginTop: 12, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
              {order.items.map((item) => (
                <div key={item.id} style={styles.itemRow}>
                  <span>{item.product_name} × {item.quantity}</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>
                    ${(Number(item.unit_price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ ...styles.itemRow, fontWeight: 600, marginTop: 8 }}>
              <span>Total</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>${Number(order.total_amount).toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 14,
    padding: '3px 0',
  },
};
