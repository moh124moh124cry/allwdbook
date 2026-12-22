/* Read-only rendering from the official release registry. No wallet or payment access. */
(() => {
  'use strict';
  const raw=window.MEMBOOK_RELEASES;
  if(raw?.schema!==1||!Array.isArray(raw.coins)||!Array.isArray(raw.collections)) return;
  const categories=['Technology & AI','Politics','Sports','Viral Trends','Culture & Heritage','MemBook'];
  const slug=s=>typeof s==='string'&&/^[a-z0-9_-]{1,80}$/.test(s);
  const address=s=>{if(typeof s!=='string'||!(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/).test(s))return false;const abc='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';let n=0n;for(const c of s)n=n*58n+BigInt(abc.indexOf(c));let len=0;while(n>0n){len++;n>>=8n;}return len+(s.match(/^1*/)?.[0].length||0)===32;};
  const txt=(s,max=180)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
  const path=s=>typeof s==='string'&&/^\/(?!\/)[a-zA-Z0-9_./-]+$/.test(s)&&!s.split('/').includes('..');
  const uniq=(arr,fn)=>{const seen=new Set;return arr.filter(x=>{const key=fn(x);if(seen.has(key))return false;seen.add(key);return true;})};
  const coins=uniq(raw.coins.filter(c=>c&&slug(c.id)&&txt(c.name)&&txt(c.symbol,24)&&address(c.mint)&&categories.includes(c.category)),c=>c.mint);
  const collections=uniq(raw.collections.filter(c=>c&&slug(c.id)&&txt(c.name)&&(!c.marketSlug||slug(c.marketSlug))&&(!c.coinMint||coins.some(a=>a.mint===c.coinMint))).map(c=>({...c,assets:uniq((Array.isArray(c.assets)?c.assets:[]).filter(a=>a&&address(a.address)&&txt(a.name)),a=>a.address)})),c=>c.id);
  if(!coins.length||!collections.length)return;
  const labels={
    en:['Releases','NFT collections','On Magic Eden','View on Solscan','Copy address','Copied','Select and copy','View on Pump.fun','Launch','Read the story','Related NFT','Verify NFT on Solana','No claim link is provided here.','Official NFT collections'],
    ar:['الإصدارات','مجموعات NFT','عرض على Magic Eden','عرض على Solscan','نسخ العنوان','تم النسخ','حدد العنوان وانسخه','عرض على Pump.fun','الإطلاق','اقرأ القصة','NFT المرتبط','تحقق من NFT على Solana','لا يتوفر رابط مطالبة هنا.','مجموعات NFT الرسمية'],
    fr:['Lancements','Collections NFT','Voir sur Magic Eden','Voir sur Solscan','Copier l’adresse','Copié','Sélectionnez et copiez','Voir sur Pump.fun','Lancement','Lire l’histoire','NFT associé','Vérifier sur Solana','Aucun lien de réclamation ici.','Collections NFT officielles'],
    es:['Lanzamientos','Colecciones NFT','Ver en Magic Eden','Ver en Solscan','Copiar dirección','Copiado','Seleccionar y copiar','Ver en Pump.fun','Lanzamiento','Leer la historia','NFT relacionado','Verificar en Solana','Sin enlace de reclamación.','Colecciones NFT oficiales'],
    'pt-BR':['Lançamentos','Coleções NFT','Ver no Magic Eden','Ver no Solscan','Copiar endereço','Copiado','Selecione e copie','Ver no Pump.fun','Lançamento','Leia a história','NFT relacionado','Verificar na Solana','Sem link de resgate.','Coleções NFT oficiais'],
    hi:['लॉन्च','NFT संग्रह','Magic Eden पर देखें','Solscan पर देखें','पता कॉपी करें','कॉपी किया','चुनें और कॉपी करें','Pump.fun पर देखें','लॉन्च','कहानी पढ़ें','संबंधित NFT','Solana पर सत्यापित करें','यहाँ क्लेम लिंक नहीं है।','आधिकारिक NFT संग्रह'],
    id:['Rilis','Koleksi NFT','Lihat di Magic Eden','Lihat di Solscan','Salin alamat','Disalin','Pilih dan salin','Lihat di Pump.fun','Rilis','Baca cerita','NFT terkait','Verifikasi di Solana','Tidak ada tautan klaim.','Koleksi NFT resmi'],
    vi:['Phát hành','Bộ sưu tập NFT','Xem trên Magic Eden','Xem trên Solscan','Sao chép địa chỉ','Đã sao chép','Chọn và sao chép','Xem trên Pump.fun','Phát hành','Đọc câu chuyện','NFT liên quan','Xác minh trên Solana','Không có liên kết nhận.','Bộ sưu tập NFT chính thức'],
    tr:['Lansmanlar','NFT Koleksiyonları','Magic Eden’da gör','Solscan’de gör','Adresi kopyala','Kopyalandı','Seç ve kopyala','Pump.fun’da gör','Lansman','Hikâyeyi oku','İlgili NFT','Solana’da doğrula','Talep bağlantısı yok.','Resmî NFT koleksiyonları'],
    ko:['출시','NFT 컬렉션','Magic Eden에서 보기','Solscan에서 보기','주소 복사','복사됨','선택 후 복사','Pump.fun에서 보기','출시','이야기 읽기','관련 NFT','Solana에서 확인','클레임 링크 없음.','공식 NFT 컬렉션']
  };
  const publisherAddress={"en":"Address supplied by the publisher; independently verify on Solana.","ar":"العنوان مقدم من ناشر المشروع؛ تحقق منه بشكل مستقل على Solana.","fr":"Adresse fournie par l’éditeur ; vérifiez-la indépendamment sur Solana.","es":"Dirección facilitada por el editor; compruébela en Solana.","pt-BR":"Endereço fornecido pelo criador; verifique-o na Solana.","hi":"प्रकाशक द्वारा दिया गया पता; Solana पर स्वतंत्र रूप से सत्यापित करें।","id":"Alamat dari penerbit; verifikasi secara mandiri di Solana.","vi":"Địa chỉ do nhà phát hành cung cấp; hãy xác minh độc lập trên Solana.","tr":"Yayıncı tarafından sağlanan adres; Solana’da bağımsız olarak doğrulayın.","ko":"발행자가 제공한 주소입니다. Solana에서 직접 확인하세요."};
  const words=lang=>labels[lang]||labels.en;
  const langNow=()=>document.documentElement.lang||'en';
  const make=(tag,cls,content)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el;};
  const link=(title,url,cls='')=>{const a=make('a',cls,title);a.href=url;if(url.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer';}return a;};
  const pump=c=>'https://pump.fun/coin/'+c.mint, explorer=c=>'https://solscan.io/token/'+c.mint, market=c=>'https://magiceden.io/marketplace/'+c.marketSlug;
  const chain=a=>'https://explorer.solana.com/address/'+a.address;
  const localText=(value,lang)=>typeof value==='string'?value:(value&&typeof value==='object'?(value[lang]||value.en||''):'');
  const addArtwork=(parent,src,alt)=>{if(path(src)&&/\.(?:png|jpe?g|webp|avif)$/i.test(src)){const img=make('img','catalog-art');img.src=src;img.alt=alt;img.loading='lazy';img.width=360;img.height=360;parent.append(img);}};
  function copyControl(value,label,w,status){const b=make('button','catalog-copy',label);b.type='button';b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(value.textContent.trim());status.textContent=w[5]}catch{try{const range=document.createRange();range.selectNodeContents(value);const select=window.getSelection();select.removeAllRanges();select.addRange(range)}catch{}status.textContent=w[6]}});return b;}
  function related(parent,c,w){const related=collections.filter(n=>n.coinMint===c.mint);if(!related.length)return;const wrap=make('div','catalog-related');for(const n of related)wrap.append(link(w[10]+' · '+n.name,(n.marketSlug?market(n):'/nft/#release-'+n.id),'btn catalog-market'));parent.append(wrap);}
  function homeCard(c,lang,translations,filterLabels){const w=words(lang),article=make('article','coin catalog-generated');article.dataset.releaseId=c.id;addArtwork(article,c.image,c.name);const body=make('div','body'),cat=translations?.[filterLabels?.[c.category]]||c.category;
    body.append(make('span','tag',cat));const title=make('h2','',c.name);body.append(title,make('p','coin-meta','$'+c.symbol+' · SOLANA'));if(typeof c.launched==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(c.launched)){const d=new Date(c.launched+'T00:00:00Z');if(!isNaN(d))body.append(make('p','coin-meta',w[8]+' · '+new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(d)));}
    const description=localText(c.description,lang);if(txt(description,4000))body.append(make('p','ifli-description',description));
    const addressEl=make('div','address',c.mint);addressEl.dir='ltr';const status=make('p','catalog-copy-status');status.setAttribute('role','status');const row=make('div','contract-row');row.append(addressEl,copyControl(addressEl,w[4],w,status));body.append(row,status);if(c.verification==='publisher-provided')body.append(make('p','catalog-detail',publisherAddress[lang]||publisherAddress.en));
    const actions=make('div','coin-links');if(path(c.storyPath))actions.append(link(w[9],c.storyPath,'btn'));actions.append(link(w[7],pump(c),'btn'),link(w[3],explorer(c),'explorer'));body.append(actions);related(body,c,w);article.append(body);return article;
  }
  function renderHome(filter,lang,translations,filterLabels){const grid=document.querySelector('#collection .cards');if(!grid)return null;const w=words(lang);grid.querySelectorAll('.catalog-generated,.catalog-related').forEach(el=>el.remove());const showAll=filter==='Home'||filter==='All Coins';let shown=0;for(const c of coins){const show=showAll||c.category===filter;const existing=c.existingCard&&document.getElementById(c.existingCard);if(existing){existing.hidden=!show;const body=existing.querySelector('.body');if(body)related(body,c,w);if(show)shown++;}else if(show){const card=homeCard(c,lang,translations,filterLabels);if(c.category==='MemBook')grid.prepend(card);else grid.append(card);shown++;}}
    const tally=document.querySelector('#collection [data-i="9"]');if(tally)tally.textContent=w[0]+' · '+new Intl.NumberFormat(lang).format(coins.length);const tick=document.querySelector('.ticker span');if(tick)tick.textContent='⚡ MEMBOOK ★ '+coins.map(c=>'$'+c.symbol+' — '+c.name.toUpperCase()).join(' ★ ')+' ★ SOLANA ★ WORLDMEMEFLASH ★ '+coins.map(c=>'$'+c.symbol).join(' ★ ');return shown;}
  function collectionCard(c,lang,cls){const w=words(lang),card=make('article',cls);card.id='release-'+c.id;addArtwork(card,c.image,c.name);card.append(make('h3','',c.name));const linked=coins.find(a=>a.mint===c.coinMint);if(linked)card.append(make('p','catalog-detail','$'+linked.symbol+' · '+linked.name));const desc=localText(c.description,lang);if(txt(desc,2000))card.append(make('p','catalog-detail',desc));
    if(Number.isInteger(c.supply)&&c.supply>0)card.append(make('p','catalog-detail',new Intl.NumberFormat(lang).format(c.supply)+' NFT'));
    if(c.marketSlug)card.append(link(w[2],market(c),'btn catalog-market'));
    for(const a of c.assets){const r=make('div','catalog-nft-asset');r.append(make('strong','',a.name),link(w[11],chain(a),'catalog-chain'),link('Magic Eden ↗','https://magiceden.io/item-details/'+a.address,'catalog-chain'));card.append(r);}
    return card;
  }
  function renderNFT(){const target=document.getElementById('catalog-extra-nft');if(!target)return;const lang=langNow(),w=words(lang);const additional=collections.filter(c=>c.existingClaim!=='genesis');target.hidden=!additional.length;target.replaceChildren();if(!additional.length)return;target.append(make('h2','',w[1]));const grid=make('div','catalog-grid');for(const c of additional)grid.append(collectionCard(c,lang,'catalog-collection'));target.append(grid);target.append(make('p','catalog-detail',w[12]));}
  function renderTrust(){const target=document.querySelector('#verify .asset-grid'),nft=document.getElementById('catalog-trust-nft');if(!target||!nft)return;const lang=langNow(),w=words(lang);
    target.replaceChildren();for(const c of coins){const card=make('article','asset'),top=make('div','asset-top');top.append(make('h3','',c.name),make('b','chip','$'+c.symbol));const addr=make('code','',c.mint);addr.dir='ltr';const status=make('p','catalog-copy-status');status.setAttribute('role','status');const actions=make('div','actions');const copy=copyControl(addr,w[4],w,status);copy.className='action copy';actions.append(copy,link(w[7]+' ↗',pump(c),'action amber'),link(w[3]+' ↗',explorer(c),'action muted'));card.append(top,addr,actions,status);if(c.verification==='publisher-provided')card.append(make('p','catalog-detail',publisherAddress[lang]||publisherAddress.en));target.append(card);}
    nft.replaceChildren(make('h3','catalog-subtitle',w[13]));const grid=make('div','asset-grid');for(const c of collections)grid.append(collectionCard(c,lang,'asset catalog-collection'));nft.append(grid);
  }
  window.MemBookCatalogUI=Object.freeze({renderHome,collectionCount:collections.length});
  function refresh(){renderNFT();renderTrust();}
  refresh();if(document.getElementById('catalog-extra-nft')||document.getElementById('catalog-trust-nft'))new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
