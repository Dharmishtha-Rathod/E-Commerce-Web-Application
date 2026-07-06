// Utility: generate a bcrypt hash for a plaintext password.
// Usage: node scripts/hashPassword.js myPassword123
const bcrypt = require('bcrypt');

const plain = process.argv[2];

if (!plain) {
  console.error('Usage: node scripts/hashPassword.js <password>');
  process.exit(1);
}

bcrypt.hash(plain, 10).then((hash) => {
  console.log('Bcrypt hash:');
  console.log(hash);
});
