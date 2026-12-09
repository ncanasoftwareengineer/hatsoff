const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const outputFile = path.join(root, 'src', 'styles', 'output.css');

if (fs.existsSync(outputFile)) {
  const content = fs.readFileSync(outputFile, 'utf8');
  const optimized = content
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s+/g, ' ')
    .trim();

  fs.writeFileSync(outputFile, optimized);
}
