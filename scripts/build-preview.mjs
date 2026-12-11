import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {installFreedomEffects} from '../src/freedom-motion.mjs';
import {createFreedomEnergyRenderer} from '../src/freedom-renderer.mjs';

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

const decorationStart=source.indexOf('function installThemeDecorations(');
const materializeStart=source.indexOf('function materializeThemeAssets(',decorationStart);
const energyStart=source.indexOf('function createGnEnergyRenderer(',materializeStart);
if(decorationStart<0||materializeStart<0||energyStart<0)throw new Error('此引擎缺少素材主题装饰机制');
const freedomTemplate=await fs.readFile(path.join(root,'src/freedom-preview.template.html'),'utf8');
const freedomCss=await fs.readFile(path.join(root,'themes/gundam-freedom/theme.css'),'utf8');
const freedomManifest=await fs.readFile(path.join(root,'themes/gundam-freedom/theme.json'),'utf8');
const freedomHtml=freedomTemplate
  .replace('__DECORATION_SOURCE__',()=>source.slice(decorationStart,energyStart))
  .replace('__FREEDOM_MOTION_SOURCE__',()=>installFreedomEffects.toString()+'\n'+createFreedomEnergyRenderer.toString())
  .replace('__FREEDOM_CSS__',()=>JSON.stringify(freedomCss))
  .replace('__FREEDOM_MANIFEST__',()=>freedomManifest);
await fs.writeFile(path.join(root,'preview/freedom-preview.html'),freedomHtml);
console.log('已生成 preview/freedom-preview.html');
