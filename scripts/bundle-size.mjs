import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const assetsDir = join(process.cwd(), 'frontend', 'dist', 'assets');

function filesIn(dir) {
  const rows = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isFile()) rows.push({ name, size: statSync(p).size, gzip: gzipSync(readFileSync(p)).length });
  }
  return rows;
}

const rows = filesIn(assetsDir).sort((a, b) => b.size - a.size);
let total = 0;
let totalGzip = 0;

console.log('Файл | KB | gzip KB');
for (const r of rows) {
  total += r.size;
  totalGzip += r.gzip;
  console.log(r.name + ' | ' + (r.size / 1024).toFixed(1) + ' | ' + (r.gzip / 1024).toFixed(1));
}
console.log('Итого | ' + (total / 1024).toFixed(1) + ' | ' + (totalGzip / 1024).toFixed(1));
