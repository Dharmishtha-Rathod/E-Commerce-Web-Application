import { Link, Outlet, useLocation } from 'react-router-dom';

export default function AdminDashboard() {
  const location = useLocation();
  const tabs = [
    { path: '/admin/products', label: 'Products' },
    { path: '/admin/orders', label: 'Orders' },
  ];

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <h1 style={{ fontSize: 28, marginBottom: 4 }}>Admin</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 24, fontSize: 14 }}>
        Manage the catalog and track incoming orders.
      </p>

      <div style={styles.tabs}>
        {tabs.map((tab) => (
          <Link
            key={tab.path}
            to={tab.path}
            style={{
              ...styles.tab,
              ...(location.pathname.startsWith(tab.path) ? styles.tabActive : {}),
            }}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <Outlet />
    </div>
  );
}

const styles = {
  tabs: {
    display: 'flex',
    gap: 4,
    borderBottom: '1px solid var(--line)',
    marginBottom: 24,
  },
  tab: {
    padding: '10px 4px',
    marginRight: 24,
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none',
    color: 'var(--muted)',
    borderBottom: '2px solid transparent',
  },
  tabActive: {
    color: 'var(--ink)',
    borderBottomColor: 'var(--clay)',
  },
};
