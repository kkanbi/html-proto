import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const base=path.dirname(fileURLToPath(import.meta.url));
const read=name=>fs.readFileSync(path.join(base,name),'utf8');
const context={window:{}};
vm.runInNewContext(read('products.js'),context);
const escape=value=>String(value??'확인 중').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const grades={'강추':5,'추천':4,'무난무난':3,'미묘쓰':2,'비추':1,'어나더레벨':6};
const isPinned=p=>p.id===context.window.KKANBI_PINNED_ID && p.grade==='어나더레벨';
const sorted=[...context.window.KKANBI_PRODUCTS].sort((a,b)=>Number(isPinned(b))-Number(isPinned(a)));
const rows=sorted.map(p=>{
  const links=[];
  if(!p.demo) for(const [name,key,cls] of [['네이버','naverUrl','naver'],['쿠팡','coupangUrl','coupang']]){
    try{const url=new URL(p[key]);if(url.protocol==='https:')links.push(`<a class="buy live ${cls}" href="${escape(url.href)}" target="_blank" rel="sponsored noopener noreferrer">${name}에서 보기 ↗</a>`);}catch{}
  }
  return `<tr data-group="${escape(p.group)}"${isPinned(p)?' class="pinned-product"':''}><th scope="row"><div class="product-name">${isPinned(p)?'<span class="pinned-label">📌 맨 위 고정</span>':''}<span class="tag">${escape(p.label)}</span><strong>${escape(p.name)}</strong><div class="purchase-links">${links.join('')||'<span class="buy" aria-disabled="true">구매 링크 준비 중</span>'}</div></div></th><td><span class="grade grade-${grades[p.grade]||'pending'}">${escape(p.grade)}</span></td>${['recommendedFor','pros','cons','testBasis'].map(k=>`<td>${escape(p[k])}</td>`).join('')}<td><span class="link-location">← 상품명 아래 구매 링크</span></td></tr>`;
}).join('\n');
let html=read('page.template.html');
html=html.replace('<link rel="stylesheet" href="style.css">',()=>`<style>\n${read('style.css')}\n</style>`);
html=html.replace('  <script src="products.js" defer></script>','').replace('  <script src="app.js" defer></script>','');
html=html.replace('src="assets/kkanbi.png"',()=>`src="data:image/png;base64,${fs.readFileSync(path.join(base,'assets/kkanbi.png')).toString('base64')}"`);
html=html.replace('<tbody id="products"></tbody>',()=>`<tbody id="products">${rows}</tbody>`);
html=html.replace('</body>',()=>`<script>\n${read('products.js')}\n${read('app.js')}\n</script>\n</body>`);
fs.writeFileSync(path.join(base,'index.html'),html);
console.log(`Built self-contained index.html with ${context.window.KKANBI_PRODUCTS.length} visible product rows.`);
