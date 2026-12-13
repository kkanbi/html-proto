(() => {
  'use strict';
  const pinnedId = window.KKANBI_PINNED_ID;
  const isPinned = p => p.id === pinnedId && p.grade === '어나더레벨';
  const products = [...(window.KKANBI_PRODUCTS || [])].sort((a,b) => Number(isPinned(b))-Number(isPinned(a)));
  const list = document.querySelector('#products');
  const search = document.querySelector('#search');
  let filter = 'all';
  let group = 'all';
  const groupNames = {toys:'장난감',household:'생활용품',clothing:'옷',food:'먹거리'};
  const drawings = {
    chopper:'<path d="M66 72h88l-8 91q-1 12-13 12H88q-12 0-14-12Z" fill="#fffdf8" stroke="#5e6352" stroke-width="3"/><path d="M109 88v65m0-24-25-8m25 25 25-8" fill="none" stroke="#a3a793" stroke-width="4" stroke-linecap="round"/><path d="M62 65q0-10 10-10h77q11 0 11 10v13H62Z" fill="#646957" stroke="#484d40" stroke-width="3"/><rect x="84" y="21" width="54" height="38" rx="12" fill="#6b705b" stroke="#484d40" stroke-width="3"/><rect x="99" y="27" width="23" height="7" rx="3" fill="#b4b79d"/><path d="M139 39q30 0 30 20v32" fill="none" stroke="#484d40" stroke-width="3"/><text x="111" y="72" text-anchor="middle" fill="#fffdf8" font-size="9" font-family="sans-serif">NINJA</text>',
    food:'<path d="M61 64h102l-9 108H70Z" fill="#fff7e8" stroke="#a77d5e" stroke-width="3"/><path d="M57 56h110v15H57Z" fill="#e2a67d" stroke="#a77d5e" stroke-width="3"/><rect x="74" y="90" width="75" height="56" rx="5" fill="#ebc9a8"/><path d="M96 110q14-21 27 0-2 21-14 25-13-7-13-25" fill="#b47a4f"/><path d="M109 104v24" stroke="#f3d7ad" stroke-width="2"/><path d="M85 38q-8-11 0-19m25 19q-8-11 0-19m25 19q-8-11 0-19" fill="none" stroke="#c4a38c" stroke-width="3" stroke-linecap="round"/>',
    toy:'<path d="M52 112h53v58H52Z" fill="#dfae79" stroke="#796c58" stroke-width="3"/><path d="m52 112 27-20 26 20-26 20Z" fill="#f5d6aa" stroke="#796c58" stroke-width="3"/><path d="M79 132v38m0-38 26-20" fill="none" stroke="#796c58" stroke-width="3"/><rect x="113" y="120" width="53" height="50" rx="6" fill="#9bb3a0" stroke="#607c68" stroke-width="3"/><circle cx="138" cy="94" r="27" fill="#f2c7ad" stroke="#a98570" stroke-width="3"/><circle cx="130" cy="91" r="2" fill="#796c58"/><circle cx="147" cy="91" r="2" fill="#796c58"/><path d="M131 101q8 7 15 0" fill="none" stroke="#796c58" stroke-width="2" stroke-linecap="round"/><path d="m66 70 11-20 11 20Z" fill="#d2ad69"/>'
  };
  const safeUrl = value => { try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; } };
  const text = (tag, value, className) => { const el = document.createElement(tag); el.textContent = value; if(className) el.className = className; return el; };
  function card(product) {
    const el = document.createElement('tr'); el.dataset.group = product.group;
    const identity = document.createElement('th'); identity.scope = 'row';
    const media = document.createElement('div'); media.className = 'product-image'; media.style.setProperty('--tile', product.color);
    if(product.image) { const img = document.createElement('img'); img.src = product.image; img.alt = product.name; img.loading = 'lazy'; media.append(img); }
    else { media.innerHTML = '<svg viewBox="0 0 220 200" aria-hidden="true">' + (drawings[product.art] || drawings.toy) + '</svg>'; }
    media.append(text('span', product.label, 'image-label'));
    if(product.demo) media.append(text('span', '디자인 예시 · 제품 사진 아님', 'demo-label'));
    const copy = document.createElement('div'); copy.className = 'product-name';
    if(isPinned(product)) { el.className = 'pinned-product'; copy.append(text('span','📌 맨 위 고정','pinned-label')); }
    copy.append(text('span', product.label, 'tag'), text('strong', product.name));
    identity.append(media, copy); el.append(identity);
    const grades = {'강추':5,'추천':4,'무난무난':3,'미묘쓰':2,'비추':1,'어나더레벨':6};
    const gradeCell = document.createElement('td');
    gradeCell.append(text('span', product.grade || '확인 중', 'grade grade-'+(grades[product.grade] || 'pending'))); el.append(gradeCell);
    ['recommendedFor','pros','cons','testBasis'].forEach(key => el.append(text('td', product[key] || '확인 중')));
    const linkCell = document.createElement('td');
    const links = document.createElement('div'); links.className = 'purchase-links';
    const stores = [
      {name:'네이버', url:product.naverUrl, className:'naver'},
      {name:'쿠팡', url:product.coupangUrl, className:'coupang'}
    ];
    stores.forEach(store => {
      const url = product.demo ? '' : safeUrl(store.url);
      if(url) { const a = text('a', store.name+'에서 보기 ↗', 'buy live '+store.className); a.href = url; a.target = '_blank'; a.rel = 'sponsored noopener noreferrer'; a.setAttribute('aria-label',product.name+' '+store.name+'에서 보기 (새 창)'); links.append(a); }
    });
    if(!links.children.length) { const pending = text('span', '구매 링크 준비 중', 'buy'); pending.setAttribute('aria-disabled','true'); links.append(pending); }
    copy.append(links);
    linkCell.append(text('span', '← 상품명 아래 구매 링크', 'link-location')); el.append(linkCell); return el;
  }
  function render() {
    const query = search.value.trim().toLocaleLowerCase('ko');
    const visible = products.filter(p => (filter === 'all' || p.category === filter) && (group === 'all' || p.group === group) && [p.name,p.label,p.grade,p.recommendedFor,p.pros,p.cons,p.testBasis].filter(Boolean).join(' ').toLocaleLowerCase('ko').includes(query));
    list.replaceChildren(...visible.map(card));
    document.querySelector('#count').textContent = visible.length + '개';
    document.querySelector('#empty').hidden = visible.length > 0;
    document.querySelector('#result-label').textContent = (groupNames[group] ? groupNames[group]+' · ' : '') + (filter === 'repeat' ? '또 사게 되는 것들' : filter === 'recommend' ? '써보고 남겨둔 것들' : '우리 집 추천 선반');
  }
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b => { const selected = b === button; b.classList.toggle('active', selected); b.setAttribute('aria-pressed',String(selected)); }); render();
  }));
  document.querySelectorAll('[name="shelf-group"]').forEach(radio => radio.addEventListener('change', () => { group = radio.value; render(); }));
  search.addEventListener('input', render);
  document.querySelector('#reset').addEventListener('click', () => { search.value = ''; group = 'all'; document.querySelector('#group-all').checked = true; document.querySelector('[data-filter="all"]').click(); search.focus(); });
  render();
})();
