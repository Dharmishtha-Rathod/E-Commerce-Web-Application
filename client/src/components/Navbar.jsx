import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header style={styles.header}>
      <div className="container" style={styles.inner}>
        <Link to="/" style={styles.logo}>
          Ledger&nbsp;&amp;&nbsp;Goods
        </Link>

        <nav style={styles.nav}>
          <Link to="/" style={styles.link}>Catalog</Link>
          {user && <Link to="/orders" style={styles.link}>My Orders</Link>}
          {isAdmin && <Link to="/admin" style={styles.link}>Admin</Link>}

          <Link to="/cart" style={styles.cartLink}>
            Cart{totalItems > 0 && <span style={styles.badge}>{totalItems}</span>}
          </Link>

          {user ? (
            <div style={styles.userBlock}>
              <span style={styles.userName}>{user.name}</span>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" style={styles.link}>Log in</Link>
              <Link to="/register" className="btn btn-sm">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

const styles = {
  header: {
    borderBottom: '1px solid var(--line)',
    background: 'var(--paper-raised)',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
  },
  logo: {
    fontFamily: 'var(--font-display)',
    fontSize: 20,
    fontWeight: 700,
    textDecoration: 'none',
    color: 'var(--ink)',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: 22,
  },
  link: {
    fontSize: 13,
    fontWeight: 500,
    textDecoration: 'none',
    color: 'var(--ink)',
  },
  cartLink: {
    fontSize: 13,
    fontWeight: 600,
    textDecoration: 'none',
    color: 'var(--ink)',
    position: 'relative',
  },
  badge: {
    marginLeft: 6,
    background: 'var(--clay)',
    color: '#fff',
    fontSize: 11,
    fontFamily: 'var(--font-mono)',
    padding: '1px 6px',
    borderRadius: 10,
  },
  userBlock: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  userName: {
    fontSize: 13,
    color: 'var(--muted)',
  },
};
