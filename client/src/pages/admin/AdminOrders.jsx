import { useEffect, useState } from 'react';
import api from '../../api/axios';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    setLoading(true);
    const { data } = await api.get('/orders');
    setOrders(data);
    setLoading(false);
  }

  async function handleStatusChange(orderId, status) {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    await api.put(`/orders/${orderId}/status`, { status });
  }

  if (loading) return <p style={{ color: 'var(--muted)' }}>Loading…</p>;
  if (orders.length === 0) return <p style={{ color: 'var(--muted)' }}>No orders yet.</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {orders.map((order) => (
        <div key={order.id} className="card" style={{ padding: 18 }}>
          <div style={styles.header}>
            <div>
              <div style={{ fontWeight: 600 }}>
                Order #{order.id} — {order.customer_name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                {order.customer_email} · {new Date(order.created_at).toLocaleDateString()}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                Ship to: {order.shipping_address}
              </div>
            </div>
            <select
              value={order.status}
              onChange={(e) => handleStatusChange(order.id, e.target.value)}
              style={styles.statusSelect}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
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
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  statusSelect: {
    border: '1px solid var(--line)',
    borderRadius: 3,
    padding: '6px 10px',
    fontSize: 13,
    textTransform: 'capitalize',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 14,
    padding: '3px 0',
  },
};
