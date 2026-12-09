import { readFileSync } from 'fs';
const src = readFileSync('src/views/planner.js','utf8');
const lines = src.split(/\r?\n/);
let inSq=false,inDq=false,inTpl=false,inLineC=false,inBlockC=false,depth=0;
for(let i=0;i<lines.length;i++){
  const line = lines[i];
  for(let j=0;j<line.length;j++){
    const ch=line[j];
    const nxt = line[j+1]||'';
    if(inLineC){ if(ch==='\n'){ inLineC=false; } continue; }
    if(inBlockC){ if(ch==='*' && nxt==='/' ){ inBlockC=false; j++; } continue; }
    if(inTpl){ if(ch==='`' && line[j-1] !== '\\'){ inTpl=false; } else if(ch==='\\' && nxt==='`'){ j++; } continue; }
    if(inSq){ if(ch==='\'' && line[j-1] !== '\\'){ inSq=false; } continue; }
    if(inDq){ if(ch==='"' && line[j-1] !== '\\'){ inDq=false; } continue; }
    if(ch==='/' && nxt==='/' ){ inLineC=true; j++; continue; }
    if(ch==='/' && nxt==='*'){ inBlockC=true; j++; continue; }
    if(ch==='`'){ inTpl=true; continue; }
    if(ch==='\'') { inSq=true; continue; }
    if(ch==='"') { inDq=true; continue; }
    if(ch==='{'){ depth++; }
    if(ch=='}'){ depth--; }
  }
  if(depth!==0){ console.log('after line', i+1, 'depth', depth); }
}
console.log('final depth', depth);
