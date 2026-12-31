// Only CSS is public. The Vercel function serves the editor after authentication.
const fs = require('node:fs');
fs.mkdirSync('dist', {recursive:true});
fs.copyFileSync('public/styles.css', 'dist/styles.css');
if (fs.readdirSync('dist').some(file => file !== 'styles.css')) {
  throw Error('Use an empty dist directory before building.');
}
