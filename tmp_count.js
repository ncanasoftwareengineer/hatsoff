import { readFileSync } from 'fs';
const src = readFileSync('src/views/planner.js', 'utf8');
const ticks = (src.match(/`/g) || []).length;
const exports = (src.match(/\bexport\b/g) || []).length;
console.log(JSON.stringify({ticks, exports, len: src.length}));
