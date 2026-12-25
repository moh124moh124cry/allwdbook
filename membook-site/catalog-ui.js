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
  const upcoming=uniq((Array.isArray(raw.upcoming)?raw.upcoming:[]).filter(c=>c&&slug(c.id)&&!coins.some(x=>x.id===c.id)&&categories.includes(c.category)&&typeof c.launchAt==='string'&&Number.isFinite(Date.parse(c.launchAt))&&path(c.image)),c=>c.id);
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
  const explorer=c=>'https://solscan.io/token/'+c.mint, market=c=>'https://magiceden.io/marketplace/'+c.marketSlug;
  // The official www web entry redirects to the specific coin; copy the Solana web URL if Android opens the app.
  const pumpWeb=c=>'https://www.pump.fun/coin/'+encodeURIComponent(c.mint), pumpBrowser=c=>'https://solana.pump.fun/coin/'+encodeURIComponent(c.mint);
  // Pump's own coin-page mobile banner uses join.pump.fun/HSag with both
  // deep_link_value and mint. Its Android response opens the official package
  // using pump://?… and a browser_fallback_url. Open directly on a user tap.
  const pumpAppLink=c=>{
    const web=pumpBrowser(c),q=new URLSearchParams({
      pid:'web_retail',c:'app_banner',af_adset:'app_banner_2025_10',
      af_ad:'legacy_banner',af_sub1:'xp_23ay4e',af_sub2:'placement:home_bottom',
      af_web_dp:web,af_android_url:web,af_ios_url:web,
      deep_link_value:c.mint,af_dp:'pump://',mint:c.mint
    });
    return 'https://join.pump.fun/HSag?'+q.toString();
  };
  const pumpAndroidLink=c=>{
    const web=pumpBrowser(c),q=new URLSearchParams({
      af_ad:'legacy_banner',af_adset:'app_banner_2025_10',af_android_url:web,
      af_deeplink:'true',af_dp:'pump://',af_ios_url:web,af_sub1:'xp_23ay4e',
      af_sub2:'placement:home_bottom',campaign:'app_banner',
      deep_link_value:c.mint,media_source:'web_retail',mint:c.mint
    });
    return 'intent://?'+q.toString()+'#Intent;scheme=pump;package=com.batonresearch.pump;S.browser_fallback_url='+encodeURIComponent(web)+';end';
  };
  const isAndroid=/Android/i.test(navigator.userAgent);
  const isMobileApple=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const pumpBuy=c=>{
    // Preserve IFLI's existing path: the owner verified it opens the correct app screen.
    if(isAndroid&&c.mint==='BUX24ct1DHscaruLv3dxquMeTsMiBXRyJdJBYwxTpump')return pumpWeb(c);
    return isAndroid?pumpAndroidLink(c):isMobileApple?pumpAppLink(c):pumpWeb(c);
  };
  const chain=a=>'https://explorer.solana.com/address/'+a.address;
  const localText=(value,lang)=>typeof value==='string'?value:(value&&typeof value==='object'?(value[lang]||value.en||''):'');
  const addArtwork=(parent,src,alt)=>{if(path(src)&&/\.(?:png|jpe?g|webp|avif)$/i.test(src)){const img=make('img','catalog-art');img.src=src;img.alt=alt;img.loading='lazy';img.width=360;img.height=360;parent.append(img);}};
  function copyControl(value,label,w,status){const b=make('button','catalog-copy',label);b.type='button';b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(value.textContent.trim());status.textContent=w[5]}catch{try{const range=document.createRange();range.selectNodeContents(value);const select=window.getSelection();select.removeAllRanges();select.addRange(range)}catch{}status.textContent=w[6]}});return b;}
  function related(parent,c,w){const related=collections.filter(n=>n.coinMint===c.mint);if(!related.length)return;const wrap=make('div','catalog-related');for(const n of related)wrap.append(link(w[10]+' · '+n.name,(n.marketSlug?market(n):'/nft/#release-'+n.id),'btn catalog-market'));parent.append(wrap);}
  const storyLabels={en:['The story','Read full story','Story coming soon.'],ar:['القصة','اقرأ القصة كاملة','القصة ستنشر قريبًا.'],fr:['L’histoire','Lire toute l’histoire','Histoire à venir.'],es:['La historia','Leer la historia completa','Historia próximamente.'],'pt-BR':['A história','Leia a história completa','História em breve.'],hi:['कहानी','पूरी कहानी पढ़ें','कहानी जल्द आएगी।'],id:['Kisah','Baca kisah lengkap','Kisah segera hadir.'],vi:['Câu chuyện','Đọc toàn bộ câu chuyện','Câu chuyện sắp ra mắt.'],tr:['Hikâye','Tüm hikâyeyi oku','Hikâye yakında.'],ko:['이야기','전체 이야기 읽기','이야기 준비 중입니다.']};
  const catColor={'MemBook':'#ffda43','Technology & AI':'#bbdcff','Politics':'#ffda43','Sports':'#b9ed63','Viral Trends':'#c5b2ff','Culture & Heritage':'#8ee0d4'};
  const safeCoinImage=src=>path(src)&&/\.(?:png|jpe?g|webp|avif)$/i.test(src);
  function homeArtwork(article,c){const img=make('img','catalog-art');img.width=360;img.height=360;img.loading='lazy';img.decoding='async';img.alt=c.name;img.src=safeCoinImage(c.image)?c.image:'/icon-512.png';img.addEventListener('error',()=>{if(!img.src.endsWith('/icon-512.png'))img.src='/icon-512.png';},{once:true});article.append(img);}
  // A single purchase sleeve for every public release, in every supported language.
  const purchaseCopy={"en":["How to buy","SOLANA · PUMP.FUN","Get a Solana wallet.","Use Phantom, Solflare or another compatible wallet.","Have SOL ready.","Keep enough for your chosen amount and network fees.","Open Pump.fun.","Verify the official mint before approving any transaction.","Check the chart.","Follow the market and official updates.","BUY","CHART","Meme coins can lose all value. No returns are guaranteed."],"ar":["طريقة الشراء","SOLANA · PUMP.FUN","احصل على محفظة Solana.","استخدم Phantom أو Solflare أو محفظة متوافقة.","جهّز SOL.","احتفظ بما يكفي للمبلغ الذي تختاره ورسوم الشبكة.","افتح Pump.fun.","تحقق من عنوان العملة الرسمي قبل تأكيد أي معاملة.","تابع الرسم البياني.","تابع السوق والتحديثات الرسمية.","شراء","الرسم البياني","قد تفقد العملات الميمية كامل قيمتها. لا توجد أرباح مضمونة."],"fr":["Comment acheter","SOLANA · PUMP.FUN","Choisissez un portefeuille Solana.","Phantom, Solflare ou un autre portefeuille compatible.","Préparez du SOL.","Prévoyez le montant choisi et les frais de réseau.","Ouvrez Pump.fun.","Vérifiez l’adresse officielle avant toute transaction.","Consultez le graphique.","Suivez le marché et les annonces officielles.","ACHETER","GRAPHIQUE","Les meme coins peuvent perdre toute leur valeur. Aucun rendement garanti."],"es":["Cómo comprar","SOLANA · PUMP.FUN","Consigue una cartera Solana.","Usa Phantom, Solflare u otra cartera compatible.","Prepara SOL.","Reserva el importe elegido y las comisiones de red.","Abre Pump.fun.","Verifica la dirección oficial del token antes de confirmar.","Consulta el gráfico.","Sigue el mercado y las noticias oficiales.","COMPRAR","GRÁFICO","Las memecoins pueden perder todo su valor. No se garantizan rendimientos."],"pt-BR":["Como comprar","SOLANA · PUMP.FUN","Escolha uma carteira Solana.","Use Phantom, Solflare ou outra carteira compatível.","Tenha SOL disponível.","Reserve o valor escolhido e as taxas da rede.","Abra Pump.fun.","Verifique o endereço oficial do token antes de confirmar.","Veja o gráfico.","Acompanhe o mercado e os anúncios oficiais.","COMPRAR","GRÁFICO","Memecoins podem perder todo o valor. Não há retorno garantido."],"hi":["कैसे खरीदें","SOLANA · PUMP.FUN","Solana वॉलेट चुनें।","Phantom, Solflare या कोई संगत वॉलेट इस्तेमाल करें।","SOL तैयार रखें।","चुनी गई राशि और नेटवर्क शुल्क के लिए पर्याप्त SOL रखें।","Pump.fun खोलें।","लेनदेन की पुष्टि करने से पहले आधिकारिक मिंट पता जाँचें।","चार्ट देखें।","बाज़ार और आधिकारिक अपडेट देखें।","खरीदें","चार्ट","मीम कॉइन का पूरा मूल्य समाप्त हो सकता है। किसी रिटर्न की गारंटी नहीं है।"],"id":["Cara membeli","SOLANA · PUMP.FUN","Siapkan dompet Solana.","Gunakan Phantom, Solflare atau dompet yang kompatibel.","Siapkan SOL.","Sediakan jumlah pilihan Anda dan biaya jaringan.","Buka Pump.fun.","Verifikasi alamat mint resmi sebelum menyetujui transaksi.","Lihat grafik.","Ikuti pasar dan kabar resmi.","BELI","GRAFIK","Koin meme bisa kehilangan seluruh nilainya. Tidak ada imbal hasil yang dijamin."],"vi":["Cách mua","SOLANA · PUMP.FUN","Chuẩn bị ví Solana.","Dùng Phantom, Solflare hoặc ví tương thích.","Chuẩn bị SOL.","Có đủ SOL cho số tiền đã chọn và phí mạng.","Mở Pump.fun.","Kiểm tra địa chỉ mint chính thức trước khi xác nhận.","Xem biểu đồ.","Theo dõi thị trường và thông báo chính thức.","MUA","BIỂU ĐỒ","Meme coin có thể mất toàn bộ giá trị. Không đảm bảo lợi nhuận."],"tr":["Nasıl alınır","SOLANA · PUMP.FUN","Bir Solana cüzdanı edinin.","Phantom, Solflare veya uyumlu bir cüzdan kullanın.","SOL hazırlayın.","Seçtiğiniz miktar ve ağ ücretleri için yeterli SOL bulundurun.","Pump.fun’u açın.","İşlemi onaylamadan önce resmi mint adresini doğrulayın.","Grafiği inceleyin.","Piyasayı ve resmi güncellemeleri takip edin.","SATIN AL","GRAFİK","Meme coinler tüm değerini kaybedebilir. Getiri garantisi yoktur."],"ko":["구매 방법","SOLANA · PUMP.FUN","Solana 지갑을 준비하세요.","Phantom, Solflare 또는 호환 지갑을 사용하세요.","SOL을 준비하세요.","선택한 금액과 네트워크 수수료를 확보하세요.","Pump.fun을 여세요.","거래 승인 전에 공식 민트 주소를 확인하세요.","차트를 확인하세요.","시장과 공식 소식을 확인하세요.","구매","차트","밈 코인은 모든 가치를 잃을 수 있습니다. 수익을 보장하지 않습니다."]};
  const tradeFallback={
    en:['App opens its home screen?','Copy trading link','Paste this link into your browser.'],
    ar:['هل يفتح التطبيق الصفحة الرئيسية؟','نسخ رابط التداول','الصق هذا الرابط في متصفحك.'],
    fr:['L’application ouvre son accueil ?','Copier le lien de trading','Collez ce lien dans votre navigateur.'],
    es:['¿La app abre su inicio?','Copiar enlace de trading','Pega este enlace en tu navegador.'],
    'pt-BR':['O app abre a tela inicial?','Copiar link de negociação','Cole este link no navegador.'],
    hi:['ऐप होम स्क्रीन खोलता है?','ट्रेडिंग लिंक कॉपी करें','यह लिंक अपने ब्राउज़र में पेस्ट करें।'],
    id:['Aplikasi membuka beranda?','Salin tautan perdagangan','Tempel tautan ini di browser Anda.'],
    vi:['Ứng dụng mở trang chủ?','Sao chép liên kết giao dịch','Dán liên kết này vào trình duyệt.'],
    tr:['Uygulama ana ekranı mı açıyor?','İşlem bağlantısını kopyala','Bu bağlantıyı tarayıcınıza yapıştırın.'],
    ko:['앱이 홈 화면을 여나요?','거래 링크 복사','이 링크를 브라우저에 붙여넣으세요.']
  };
  function purchaseGuide(c,lang,marketPanel){
    const q=purchaseCopy[lang]||purchaseCopy.en,guide=make('section','trade-sleeve'),heading=make('div','trade-sleeve-heading'),intro=make('div'),title=make('h3','',q[0]);
    title.id='purchase-heading-'+c.id;guide.setAttribute('aria-labelledby',title.id);guide.dataset.mint=c.mint;
    intro.append(make('span','trade-sleeve-kicker',q[1]),title);
    const frame=make('figure','trade-sleeve-frame');homeArtwork(frame,c);const cap=make('figcaption','','$'+c.symbol);cap.dir='ltr';frame.append(cap);heading.append(intro,frame);guide.append(heading);
    const list=make('ol','trade-sleeve-steps');
    for(let i=0;i<4;i++){const row=make('li'),num=make('span','trade-sleeve-number',String(i+1).padStart(2,'0'));num.setAttribute('aria-hidden','true');num.dir='ltr';const copy=make('span');copy.append(make('strong','',q[2+i*2]),document.createTextNode(' '+q[3+i*2]));row.append(num,copy);list.append(row);}
    guide.append(list);
    const actions=make('div','trade-sleeve-actions'),buy=link(q[10]+' $'+c.symbol+' ↗',pumpBuy(c),'trade-sleeve-buy');buy.dir='auto';buy.dataset.coinMint=c.mint;if(isAndroid||isMobileApple)buy.removeAttribute('target');
    const chart=link(q[11]+' ↓',marketPanel?'#market-heading-'+c.id:'https://dexscreener.com/solana/'+encodeURIComponent(c.mint),'trade-sleeve-chart');
    if(marketPanel)chart.addEventListener('click',()=>{const details=marketPanel.querySelector('.chart-details');if(details)details.open=true;});
    const x=link('𝕏','https://x.com/MemBookGlobal','trade-sleeve-x');x.setAttribute('aria-label','X @MemBookGlobal');
    actions.append(buy,chart,x);
    const f=tradeFallback[lang]||tradeFallback.en,w=words(lang),fallback=make('details','trade-sleeve-fallback');
    const url=make('code','trade-sleeve-url',pumpBrowser(c));url.dir='ltr';url.setAttribute('translate','no');
    const status=make('p','catalog-copy-status');status.setAttribute('role','status');
    fallback.append(make('summary','',f[0]),make('p','',f[2]));
    if(isAndroid||isMobileApple){
      const appLabel={en:'Open in Pump.fun app',ar:'فتح في تطبيق Pump.fun',fr:'Ouvrir dans Pump.fun',es:'Abrir en la app Pump.fun','pt-BR':'Abrir no app Pump.fun',hi:'Pump.fun ऐप में खोलें',id:'Buka di aplikasi Pump.fun',vi:'Mở trong ứng dụng Pump.fun',tr:'Pump.fun uygulamasında aç',ko:'Pump.fun 앱에서 열기'}[lang]||'Open in Pump.fun app';
      const app=link(appLabel,pumpAppLink(c),'trade-sleeve-chrome');app.removeAttribute('target');fallback.append(app,make('br'));
    }
    if(/Android/i.test(navigator.userAgent)){
      const chromeLabel={en:'Open in Chrome',ar:'فتح في Chrome',fr:'Ouvrir dans Chrome',es:'Abrir en Chrome','pt-BR':'Abrir no Chrome',hi:'Chrome में खोलें',id:'Buka di Chrome',vi:'Mở trong Chrome',tr:'Chrome’da aç',ko:'Chrome에서 열기'}[lang]||'Open in Chrome';
      const destination=pumpBrowser(c),intent='intent://'+destination.slice('https://'.length)+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(destination)+';end';
      fallback.append(link(chromeLabel,intent,'trade-sleeve-chrome'));
    }
    fallback.append(url,copyControl(url,f[1],w,status),status);
    guide.append(actions,fallback,make('p','trade-sleeve-risk',q[12]));return guide;
  }
  function coinTools(c,lang,t){const wrap=make('div'),row=make('div','coin-actions'),favorite=make('button'),share=make('button'),result=make('p','share-result');result.hidden=true;result.setAttribute('role','status');favorite.type=share.type='button';
    const key='membook-favorite-'+c.mint;let saved=false;try{saved=localStorage.getItem(key)==='1'}catch{}
    function paint(){favorite.setAttribute('aria-pressed',String(saved));favorite.textContent=(saved?'★ ':'☆ ')+t[saved?49:48];}paint();favorite.addEventListener('click',()=>{saved=!saved;try{localStorage.setItem(key,saved?'1':'0')}catch{}paint();});
    share.textContent='↗ '+t[46];const url='https://mem.allwdbook.com/#'+encodeURIComponent(c.id);share.addEventListener('click',async()=>{try{if(navigator.share){await navigator.share({title:c.name+' | MemBook',url});return;}await navigator.clipboard.writeText(url);result.textContent=t[47];}catch(e){if(e?.name==='AbortError')return;try{await navigator.clipboard.writeText(url);result.textContent=t[47];}catch{result.textContent=url;}}result.hidden=false;});row.append(favorite,share);wrap.append(row,result);return wrap;
  }
  // Collectible artwork presentation for every published coin; original image remains unchanged.
  function displayCoinArtwork(parent,c){
    const stage=make('div','coin-art-stage'),frame=make('figure','coin-art-foil');
    stage.style.setProperty('--foil-accent',catColor[c.category]||'#ffda43');
    const top=make('div','coin-art-label');top.append(make('span','','MEMBOOK'),make('span','','SOLANA'));
    const imageWrap=make('div','coin-art-window');homeArtwork(imageWrap,c);
    const foot=make('figcaption','coin-art-caption'),symbol=make('strong','','$'+c.symbol);symbol.dir='ltr';
    const name=make('span','',c.name);name.dir='auto';foot.append(symbol,name);
    frame.append(top,imageWrap,foot);stage.append(frame);parent.append(stage);
  }
  function homeCard(c,lang,t,filterLabels){const w=words(lang),s=storyLabels[lang]||storyLabels.en,article=make('article','coin catalog-generated unified-coin');article.id=c.id;article.dataset.releaseId=c.id;article.dataset.category=c.category;displayCoinArtwork(article,c);
    const body=make('div','body'),cat=t?.[filterLabels?.[c.category]]||c.category,tag=make('span','tag coin-category',cat);tag.style.background=catColor[c.category]||'#c5b2ff';const title=make('div','coin-heading'),name=make('h2','',c.name),symbol=make('span','tag coin-symbol','$'+c.symbol);name.dir='auto';symbol.dir='ltr';title.append(name,symbol);body.append(tag,title);
    const meta=make('div','coin-meta');meta.append(make('strong','','SOLANA'),make('span','','·'),make('span','',w[8]));if(typeof c.launched==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(c.launched)){const d=new Date(c.launched+'T00:00:00Z');if(!isNaN(d)){const time=make('time','',new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(d));time.dateTime=c.launched;meta.append(time);}else meta.append(make('span','','—'));}else meta.append(make('span','','—'));if(c.live===true){const live=make('strong','tag','LIVE');live.style.background='#b9ed63';live.style.color='#191919';meta.append(live);}body.append(meta);
    const story=make('section','coin-story'),headline=make('h3','',s[0]),summary=localText(c.description,lang),full=localText(c.story,lang),slogan=localText(c.slogan,lang);headline.id='story-heading-'+c.id;story.setAttribute('aria-labelledby',headline.id);story.append(headline,make('p','story-preview',summary||s[2]));if(full||slogan){const details=make('details','release-story-details');details.append(make('summary','',s[1]));const fullBox=make('div','release-story-body');if(full)for(const part of full.split(/\n\s*\n/))if(part.trim())fullBox.append(make('p','',part.trim()));if(slogan)fullBox.append(make('p','story-slogan',slogan));details.append(fullBox);story.append(details);}body.append(story);
    const marketPanel=window.MemBookMarket?.panel(c,lang,t)||null;body.append(purchaseGuide(c,lang,marketPanel));if(marketPanel)body.append(marketPanel);
    const contract=make('div','contract-block'),addressEl=make('div','address',c.mint);addressEl.dir='ltr';addressEl.setAttribute('translate','no');const status=make('p','catalog-copy-status');status.setAttribute('role','status');const row=make('div','contract-row');row.append(addressEl,copyControl(addressEl,w[4],w,status));contract.append(make('span','contract-title',t[55]),row,status);if(c.verification==='publisher-provided')contract.append(make('p','catalog-detail verification-note',publisherAddress[lang]||publisherAddress.en));body.append(contract);
    body.append(coinTools(c,lang,t));const actions=make('div','coin-links');actions.append(link(w[7],pumpWeb(c),'btn'),link(w[3],explorer(c),'explorer'));body.append(actions);related(body,c,w);article.append(body);return article;
  }
  // Scheduled teasers contain only public placeholder metadata, never unreleased token details.
  const upcomingLabels={"en":["Mystery launch","Coming soon","Scheduled launch","Identity revealed at official launch","Awaiting official reveal"],"ar":["إطلاق غامض","قريبًا","موعد الإطلاق","سيتم الكشف عن الهوية عند الإطلاق الرسمي","في انتظار الكشف الرسمي"],"fr":["Lancement mystère","Bientôt","Lancement prévu","Identité dévoilée au lancement officiel","En attente de la révélation officielle"],"es":["Lanzamiento misterioso","Próximamente","Lanzamiento previsto","Identidad revelada en el lanzamiento oficial","Esperando la revelación oficial"],"pt-BR":["Lançamento misterioso","Em breve","Lançamento previsto","Identidade revelada no lançamento oficial","Aguardando a revelação oficial"],"hi":["रहस्यमयी लॉन्च","जल्द आ रहा है","निर्धारित लॉन्च","आधिकारिक लॉन्च पर पहचान उजागर होगी","आधिकारिक खुलासे की प्रतीक्षा"],"id":["Peluncuran misterius","Segera hadir","Jadwal peluncuran","Identitas terungkap saat peluncuran resmi","Menunggu pengungkapan resmi"],"vi":["Ra mắt bí ẩn","Sắp ra mắt","Lịch ra mắt","Danh tính được hé lộ khi ra mắt chính thức","Chờ công bố chính thức"],"tr":["Gizemli lansman","Çok yakında","Planlanan lansman","Kimlik resmî lansmanda açıklanacak","Resmî açıklama bekleniyor"],"ko":["신비로운 출시","출시 예정","예정된 출시","공식 출시 시 정체 공개","공식 공개 대기 중"]};
  function updateCountdowns(){for(const timer of document.querySelectorAll('.upcoming-countdown')){const remaining=Math.max(0,Math.ceil((Number(timer.dataset.launchAt)-Date.now())/1000));if(remaining===0){timer.textContent=timer.dataset.ended;timer.classList.add('upcoming-ended');continue;}const hh=Math.floor(remaining/3600),mm=Math.floor(remaining%3600/60),ss=remaining%60;timer.textContent=[hh,mm,ss].map(n=>String(n).padStart(2,'0')).join(':');}}
  function upcomingCard(c,lang,t){const q=upcomingLabels[lang]||upcomingLabels.en,article=make('article','coin catalog-generated unified-coin upcoming-coin');article.id=c.id;article.dataset.releaseId=c.id;article.dataset.category=c.category;article.dataset.releaseState='upcoming';
    const art=make('div','upcoming-artwork');const img=make('img','',undefined);img.src=c.image;img.alt=q[0];img.width=720;img.height=720;img.loading='eager';img.decoding='async';art.append(img);const mark=make('span','upcoming-question','?');mark.setAttribute('aria-hidden','true');art.append(mark);article.append(art);
    const body=make('div','body'),tag=make('span','tag coin-category upcoming-tag',q[1]);const heading=make('div','coin-heading'),title=make('h2','',q[0]);heading.append(title);body.append(tag,heading);
    const meta=make('div','coin-meta');meta.append(make('strong','','SOLANA'),make('span','','·'),make('span','','PUMP.FUN'));body.append(meta);
    const launch=make('div','upcoming-launch'),time=make('time','',new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short',timeZone:'UTC',hourCycle:'h23'}).format(new Date(c.launchAt))+' GMT');time.dateTime=c.launchAt;time.dir='ltr';const timer=make('div','upcoming-countdown','--:--:--');timer.dataset.launchAt=String(Date.parse(c.launchAt));timer.dataset.ended=q[4];timer.dir='ltr';launch.append(make('span','upcoming-label',q[2]),time,timer);body.append(launch);
    const story=make('section','coin-story');story.append(make('p','story-preview',localText(c.description,lang)),make('p','upcoming-note',q[3]));body.append(story);article.append(body);return article;
  }
  let renderedLang=null;
  function renderHome(filter,lang,translations,filterLabels){const grid=document.querySelector('#collection .cards');if(!grid)return null;const w=words(lang);if(renderedLang!==lang||!grid.querySelector('.unified-coin')){const openStories=new Set([...grid.querySelectorAll('.unified-coin')].filter(el=>el.querySelector('.release-story-details')?.open).map(el=>el.dataset.releaseId));const fragment=document.createDocumentFragment();for(const c of [...upcoming,...coins]){const card=c.launchAt?upcomingCard(c,lang,translations):homeCard(c,lang,translations,filterLabels);if(openStories.has(c.id)){const d=card.querySelector('.release-story-details');if(d)d.open=true;}fragment.append(card);}grid.replaceChildren(fragment);renderedLang=lang;}
    const showAll=filter==='Home'||filter==='All Coins';let shown=0;for(const c of [...upcoming,...coins]){const card=document.getElementById(c.id);if(!card)continue;card.hidden=!(showAll||c.category===filter);if(!card.hidden)shown++;}
    const tally=document.querySelector('#collection [data-i="9"]');if(tally)tally.textContent=w[0]+' · '+new Intl.NumberFormat(lang).format(coins.length);const tick=document.querySelector('.ticker span');if(tick)tick.textContent='⚡ MEMBOOK ★ '+coins.map(c=>'$'+c.symbol+' — '+c.name.toUpperCase()).join(' ★ ')+' ★ SOLANA ★ WORLDMEMEFLASH ★ '+coins.map(c=>'$'+c.symbol).join(' ★ ');updateCountdowns();requestAnimationFrame(()=>window.MemBookMarket?.refreshVisible(true));return shown;
  }
  function collectionCard(c,lang,cls){const w=words(lang),card=make('article',cls);card.id='release-'+c.id;addArtwork(card,c.image,c.name);card.append(make('h3','',c.name));const linked=coins.find(a=>a.mint===c.coinMint);if(linked)card.append(make('p','catalog-detail','$'+linked.symbol+' · '+linked.name));const desc=localText(c.description,lang);if(txt(desc,2000))card.append(make('p','catalog-detail',desc));
    if(Number.isInteger(c.supply)&&c.supply>0)card.append(make('p','catalog-detail',new Intl.NumberFormat(lang).format(c.supply)+' NFT'));
    if(c.marketSlug)card.append(link(w[2],market(c),'btn catalog-market'));
    for(const a of c.assets){const r=make('div','catalog-nft-asset');r.append(make('strong','',a.name),link(w[11],chain(a),'catalog-chain'),link('Magic Eden ↗','https://magiceden.io/item-details/'+a.address,'catalog-chain'));card.append(r);}
    return card;
  }
  function renderNFT(){const target=document.getElementById('catalog-extra-nft');if(!target)return;const lang=langNow(),w=words(lang);const additional=collections.filter(c=>c.existingClaim!=='genesis');target.hidden=!additional.length;target.replaceChildren();if(!additional.length)return;target.append(make('h2','',w[1]));const grid=make('div','catalog-grid');for(const c of additional)grid.append(collectionCard(c,lang,'catalog-collection'));target.append(grid);target.append(make('p','catalog-detail',w[12]));}
  function renderTrust(){const target=document.querySelector('#verify .asset-grid'),nft=document.getElementById('catalog-trust-nft');if(!target||!nft)return;const lang=langNow(),w=words(lang);
    target.replaceChildren();for(const c of coins){const card=make('article','asset'),top=make('div','asset-top');top.append(make('h3','',c.name),make('b','chip','$'+c.symbol));const addr=make('code','',c.mint);addr.dir='ltr';const status=make('p','catalog-copy-status');status.setAttribute('role','status');const actions=make('div','actions');const copy=copyControl(addr,w[4],w,status);copy.className='action copy';actions.append(copy,link(w[7]+' ↗',pumpWeb(c),'action amber'),link(w[3]+' ↗',explorer(c),'action muted'));card.append(top,addr,actions,status);if(c.verification==='publisher-provided')card.append(make('p','catalog-detail',publisherAddress[lang]||publisherAddress.en));target.append(card);}
    nft.replaceChildren(make('h3','catalog-subtitle',w[13]));const grid=make('div','asset-grid');for(const c of collections)grid.append(collectionCard(c,lang,'asset catalog-collection'));nft.append(grid);
  }
  if(document.querySelector('#collection .cards')&&upcoming.length)setInterval(updateCountdowns,1000);
  window.MemBookCatalogUI=Object.freeze({renderHome,collectionCount:collections.length});
  function refresh(){renderNFT();renderTrust();}
  refresh();if(document.getElementById('catalog-extra-nft')||document.getElementById('catalog-trust-nft'))new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
