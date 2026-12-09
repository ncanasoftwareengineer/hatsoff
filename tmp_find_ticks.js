import { readFileSync } from 'fs';
const src = readFileSync('src/views/planner.js','utf8');
const lines = src.split(/\r?\n/);
for(let i=0;i<lines.length;i++){
  if(lines[i].includes('`')){
    console.log((i+1)+': '+lines[i].replace(/\t/g,' '));
  }
}
console.log('total lines', lines.length);
