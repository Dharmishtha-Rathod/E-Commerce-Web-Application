import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
  const stockLabel =
    product.stock === 0 ? 'out' : product.stock <= 10 ? 'low-stock' : 'in-stock';
  const stockText =
    product.stock === 0 ? 'Out of stock' : product.stock <= 10 ? `Only ${product.stock} left` : 'In stock';

  return (
    <Link to={`/products/${product.id}`} className="card" style={styles.card}>
      <div style={styles.imageWrap}>
        <img src={product.image_url} alt={product.name} style={styles.image} />
      </div>
      <div style={styles.body}>
        <div style={styles.category}>{product.category}</div>
        <h3 style={styles.name}>{product.name}</h3>
        <div style={styles.footer}>
          <span style={styles.price}>${Number(product.price).toFixed(2)}</span>
          <span className={`stamp ${stockLabel}`}>{stockText}</span>
        </div>
      </div>
    </Link>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    textDecoration: 'none',
    color: 'var(--ink)',
    overflow: 'hidden',
    transition: 'border-color 0.15s ease',
  },
  imageWrap: {
    aspectRatio: '4 / 3',
    background: '#efe9dd',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  body: {
    padding: 14,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  category: {
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: 'var(--muted)',
  },
  name: {
    fontSize: 16,
    fontWeight: 600,
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  price: {
    fontFamily: 'var(--font-mono)',
    fontSize: 15,
    fontWeight: 500,
  },
};
