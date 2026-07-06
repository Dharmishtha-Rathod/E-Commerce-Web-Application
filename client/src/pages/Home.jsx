import { useEffect, useState } from 'react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  async function fetchProducts() {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (category) params.category = category;
      if (search) params.search = search;
      const { data } = await api.get('/products', { params });
      setProducts(data);
    } catch (err) {
      setError('Could not load products. Is the API running?');
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    fetchProducts();
  }

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <div style={styles.hero}>
        <span style={styles.eyebrow}>Current stock, priced as marked</span>
        <h1 style={styles.heroTitle}>The catalog</h1>
        <p style={styles.heroSub}>
          Everything on the shelf right now — no back orders, no guesswork on availability.
        </p>
      </div>

      <form onSubmit={handleSearchSubmit} style={styles.controls}>
        <input
          type="text"
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={styles.select}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-sm">Search</button>
      </form>

      {error && <p className="error-text">{error}</p>}
      {loading && <p style={{ color: 'var(--muted)' }}>Loading catalog…</p>}

      {!loading && !error && products.length === 0 && (
        <p style={{ color: 'var(--muted)' }}>No products match. Try a different search.</p>
      )}

      <div style={styles.grid}>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}

const styles = {
  hero: {
    borderBottom: '1px solid var(--line)',
    paddingBottom: 28,
    marginBottom: 28,
  },
  eyebrow: {
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: 'var(--clay)',
  },
  heroTitle: {
    fontSize: 42,
    marginTop: 8,
  },
  heroSub: {
    color: 'var(--muted)',
    marginTop: 8,
    maxWidth: 480,
  },
  controls: {
    display: 'flex',
    gap: 10,
    marginBottom: 28,
  },
  searchInput: {
    flex: 1,
    border: '1px solid var(--line)',
    background: 'var(--paper-raised)',
    padding: '10px 12px',
    borderRadius: 'var(--radius)',
  },
  select: {
    border: '1px solid var(--line)',
    background: 'var(--paper-raised)',
    padding: '10px 12px',
    borderRadius: 'var(--radius)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
    gap: 18,
  },
};
