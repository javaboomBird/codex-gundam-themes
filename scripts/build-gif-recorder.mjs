import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const preview=await fs.readFile(path.join(root,'preview/energy-preview.html'),'utf8');
const start=preview.indexOf('function createGnEnergyRenderer(');
const end=preview.indexOf('\nconst stage=document.getElementById',start);
const hero=preview.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/)?.[0];
if(start<0||end<0||!hero)throw new Error('独立预览缺少渲染器或主题素材，请先重新构建预览');
const template=await fs.readFile(path.join(root,'src/gif-recorder.template.html'),'utf8');
const html=template.replace('__RENDERER_SOURCE__',preview.slice(start,end)).replace('__HERO_DATA_URL__',hero);
await fs.mkdir(path.join(root,'.build'),{recursive:true});
await fs.writeFile(path.join(root,'.build/gif-recorder.html'),html);
console.log('已生成 .build/gif-recorder.html；通过本地 HTTP 打开后导出4秒预览');
