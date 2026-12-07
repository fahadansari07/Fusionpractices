// Saves the WordPress blog category tree to src/data/categories.json (name, full path, description).
import fs from 'node:fs';
const r = await fetch('https://fusionpractices.com/wp-json/wp/v2/categories?per_page=100&_fields=id,name,slug,parent,description,count');
const cats = await r.json();
const byId = new Map(cats.map((c) => [c.id, c]));
const full = (c) => (c.parent && byId.get(c.parent) ? `${full(byId.get(c.parent))}/` : '') + c.slug;
const out = cats.map((c) => ({ name: c.name, path: `/blog/category/${full(c)}/`, description: c.description, count: c.count }));
fs.writeFileSync('src/data/categories.json', JSON.stringify(out, null, 1));
console.log(out.length, 'categories');
