import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const engine=process.argv[2];
if(!engine)throw new Error('用法：node scripts/build-preview.mjs <已应用补丁的引擎目录>');
const source=await fs.readFile(path.join(engine,'src/skin-menu.mjs'),'utf8');
const start=source.indexOf('function createGnEnergyRenderer(');
if(start<0)throw new Error('此引擎尚未包含 GPU 渲染器补丁');
const renderer=source.slice(start).trim();
const template=await fs.readFile(path.join(root,'src/preview.template.html'),'utf8');
const hero=await fs.readFile(path.join(root,'themes/gundam-00-raiser/assets/hero.webp'));
const html=template.replace('__RENDERER_SOURCE__',renderer).replace('__HERO_DATA_URL__','data:image/webp;base64,'+hero.toString('base64'));
await fs.writeFile(path.join(root,'preview/energy-preview.html'),html);
console.log('已生成 preview/energy-preview.html');
