// Site üretici: `node _uret.js` → tüm sayfalar + sitemap.xml + robots.txt
// Alt çizgiyle başladığı için GitHub Pages (Jekyll) bu dosyayı yayımlamaz.
// privacy.html, hesap-silme.html, kullanim-sartlari.html: metin _yasal/ içinde (yasal metin, elle düzenlenir), tasarım buradan.
const fs = require('fs');
const path = require('path');

const SITE = 'https://krononet.com';
const PLAY = 'https://play.google.com/store/apps/details?id=com.krononet.app';
const ISBIRLIGI_EPOSTA = 'destek@krononet.com';
// Web3Forms erişim anahtarı (herkese açık olması sorun değil). Boşsa form e-posta uygulamasını açar.
const WEB3FORMS_ANAHTAR = '98a3ace3-5357-4361-bdc7-15ab1bafefc6';
const bugun = new Date().toISOString().slice(0, 10);
// içerik özeti: aynı gün içinde değişse de tarayıcı yenisini alsın
// Sürüm damgası = dosya içeriğinin özeti: aynı gün ikinci push'ta da tarayıcı yeni dosyayı alır (27 Ara)
const ozet = (ad) => require('crypto').createHash('md5').update(require('fs').readFileSync(require('path').join(__dirname, 'assets', ad), 'utf8').split(String.fromCharCode(13)).join('')).digest('hex').slice(0, 8);
const sayacSurum = ozet('sayac.js');
const cssSurum = ozet('site.css');
const hesapSurum = ozet('hesap.js');
const play = (k) => `${PLAY}&referrer=${encodeURIComponent(`utm_source=krononet.com&utm_medium=web&utm_campaign=${k}`)}`;
const kacis = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// ───────────── Veriler ─────────────
const GUN_ADI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AY_ADI = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const tarihYaz = (iso, gunlu = true) => {
  const [y, a, g] = iso.split('-').map(Number);
  const d = new Date(Date.UTC(y, a - 1, g));
  return `${g} ${AY_ADI[a - 1]} ${y}${gunlu ? ' ' + GUN_ADI[d.getUTCDay()] : ''}`;
};
const aralik = (a, b) => {
  if (!a) return '—';
  const [, a1, g1] = a.split('-').map(Number), [, a2, g2] = b.split('-').map(Number);
  return a1 === a2 ? `${g1}–${g2} ${AY_ADI[a1 - 1]}` : `${g1} ${AY_ADI[a1 - 1]} – ${g2} ${AY_ADI[a2 - 1]}`;
};

// ÖSYM 2027 takvimi (28 Ekim 2026) + MEB 2027 sınav takvimi (30 Ekim 2026).
// [ad, kategori, kurum, sınav, sınav bitiş?, başvuru başlangıç, başvuru bitiş, sonuç, not?, bağlantı?]
const TAKVIM = [
  ['YÖKDİL/1', 'dil', 'ÖSYM', '2027-02-28', null, '2027-01-12', '2027-01-20', '2027-03-26'],
  ['MSÜ', 'lise', 'ÖSYM', '2027-03-20', null, '2027-01-13', '2027-02-10', '2027-04-15', 'Millî Savunma Üniversitesi'],
  ['TUS 1. Dönem', 'tip', 'ÖSYM', '2027-03-27', null, '2027-02-02', '2027-02-10', '2027-04-22', null, '/tus-kac-gun-kaldi/'],
  ['YDS/1', 'dil', 'ÖSYM', '2027-03-28', null, '2027-02-03', '2027-02-11', '2027-04-21'],
  ['ALES/1', 'dil', 'ÖSYM', '2027-04-18', null, '2027-02-24', '2027-03-04', '2027-05-07'],
  ['YDUS', 'tip', 'ÖSYM', '2027-05-02', null, null, null, '2027-06-04'],
  ['MEB-AGS', 'kpss', 'ÖSYM', '2027-05-08', null, '2027-03-19', '2027-03-29', '2027-06-11', 'Akademi Giriş Sınavı'],
  ['ÖABT', 'kpss', 'ÖSYM', '2027-05-09', null, '2027-03-19', '2027-03-29', '2027-06-11', 'Öğretmenlik Alan Bilgisi'],
  ['LGS', 'lise', 'MEB', '2027-06-13', null, null, null, null, 'Liselere Geçiş Sistemi merkezi sınavı', '/lgs-kac-gun-kaldi/'],
  ['YKS – TYT', 'lise', 'ÖSYM', '2027-06-19', null, '2027-02-04', '2027-03-02', '2027-07-21', 'Geç başvuru 16–18 Mart', '/yks-kac-gun-kaldi/'],
  ['YKS – AYT ve YDT', 'lise', 'ÖSYM', '2027-06-20', null, '2027-02-04', '2027-03-02', '2027-07-21', 'Geç başvuru 16–18 Mart'],
  ['ALES/2', 'dil', 'ÖSYM', '2027-07-11', null, '2027-05-25', '2027-06-02', '2027-07-30'],
  ['DGS', 'dil', 'ÖSYM', '2027-07-18', null, '2027-05-26', '2027-06-03', '2027-08-12', 'Dikey Geçiş Sınavı'],
  ['YÖKDİL/2', 'dil', 'ÖSYM', '2027-07-25', null, '2027-06-08', '2027-06-16', '2027-08-13'],
  ['TUS 2. Dönem', 'tip', 'ÖSYM', '2027-08-22', null, '2027-07-05', '2027-07-13', '2027-09-16'],
  ['KPSS Lisans GY-GK', 'kpss', 'ÖSYM', '2027-09-12', null, '2027-07-08', '2027-07-19', '2027-10-13', 'A Grubu ve öğretmenlik', '/kpss-kac-gun-kaldi/'],
  ['KPSS Alan Bilgisi', 'kpss', 'ÖSYM', '2027-09-18', '2027-09-19', '2027-07-08', '2027-07-19', '2027-10-13'],
  ['DUS', 'tip', 'ÖSYM', '2027-10-24', null, '2027-09-07', '2027-09-15', '2027-11-18', 'Diş Hekimliğinde Uzmanlık', '/dus-kac-gun-kaldi/'],
  ['EUS', 'tip', 'ÖSYM', '2027-11-06', null, null, null, '2027-11-25'],
  ['YDS/2', 'dil', 'ÖSYM', '2027-11-21', null, '2027-10-05', '2027-10-13', '2027-12-10'],
  ['ALES/3', 'dil', 'ÖSYM', '2027-11-28', null, '2027-10-12', '2027-10-20', '2027-12-17'],
];
const KATEGORI = { lise: 'YKS · LGS · MSÜ', kpss: 'KPSS · Öğretmenlik', dil: 'ALES · DGS · Dil', tip: 'Tıp · Diş' };

// Kaynak: Krononet/src/hazirSablonlar.ts — orası değişirse burayı da güncelle.
// [ders, kaynak, soru, dakika, günler (1=Pzt..6=Cmt), saat]
const HG = [1, 2, 3, 4, 5, 6], HI = [1, 2, 3, 4, 5];
const PROGRAMLAR = [
  { slug: 'lgs', ad: 'LGS Haftalık Çalışma Programı', kisa: 'LGS', krono: 'sinav',
    not: '8. sınıf için okul sonrası: her gün Matematik, gün aşırı Türkçe ve Fen, kısa bir sözel ders. 18:00–20:00 arası, günde yaklaşık 1,5 saat.',
    dersler: [
      ['Türkçe', 'Branş Denemesi', 20, 30, [1, 3, 5], '18:00'], ['Fen Bilimleri', 'Branş Denemesi', 20, 40, [2, 4, 6], '18:00'],
      ['Matematik', 'Branş Denemesi', 20, 40, HG, '18:50'], ['T.C. İnkılap Tarihi', 'Branş Denemesi', 10, 15, [1, 4], '19:45'],
      ['İngilizce', 'Branş Denemesi', 10, 15, [2, 5], '19:45'], ['Din Kültürü', 'Branş Denemesi', 10, 15, [3, 6], '19:45']] },
  { slug: 'tyt', ad: 'TYT Haftalık Çalışma Programı', kisa: 'TYT', krono: 'sinav',
    not: 'Her gün Türkçe ve Matematik branş denemesi; Fen, Sosyal ve Geometri soru bankasıyla haftaya yayılır. Pazar dinlenme ve telafi günü.',
    dersler: [
      ['Türkçe', 'Branş Denemesi', 40, 45, HG, '18:00'], ['Matematik', 'Branş Denemesi', 30, 34, HG, '18:55'],
      ['Fizik', 'Soru Bankası', 15, 20, [1, 4], '19:40'], ['Kimya', 'Soru Bankası', 15, 20, [2, 5], '19:40'],
      ['Biyoloji', 'Soru Bankası', 15, 20, [3, 6], '19:40'], ['Geometri', 'Soru Bankası', 15, 20, [1, 3, 5], '20:10'],
      ['Tarih', 'Soru Bankası', 15, 20, [2], '20:10'], ['Coğrafya', 'Soru Bankası', 15, 20, [4], '20:10'],
      ['Felsefe', 'Soru Bankası', 15, 20, [6], '20:10'], ['Din Kültürü', 'Soru Bankası', 15, 20, [6], '20:40']] },
  { slug: 'ayt-sayisal', ad: 'AYT Sayısal Haftalık Çalışma Programı', kisa: 'AYT Sayısal', krono: 'odakli',
    not: 'Her gün AYT Matematik branş denemesi; Fizik, Kimya ve Biyoloji haftada ikişer kez, Geometri üç kez.',
    dersler: [
      ['Matematik', 'Branş Denemesi', 30, 68, HG, '18:00'], ['Geometri', 'Soru Bankası', 15, 25, [1, 3, 5], '19:20'],
      ['Fizik', 'Branş Denemesi', 14, 32, [2, 4], '19:20'], ['Kimya', 'Branş Denemesi', 13, 29, [2, 5], '20:05'],
      ['Biyoloji', 'Branş Denemesi', 13, 29, [4, 6], '20:05']] },
  { slug: 'ayt-esit-agirlik', ad: 'AYT Eşit Ağırlık Haftalık Çalışma Programı', kisa: 'AYT Eşit Ağırlık', krono: 'odakli',
    not: 'Her gün AYT Matematik; Edebiyat haftada üç kez branş denemesi, Tarih ve Coğrafya ikişer kez soru bankası.',
    dersler: [
      ['Matematik', 'Branş Denemesi', 30, 68, HG, '18:00'], ['Türk Edebiyatı', 'Branş Denemesi', 24, 54, [1, 3, 5], '19:20'],
      ['Geometri', 'Soru Bankası', 15, 25, [1, 5], '20:25'], ['Tarih', 'Soru Bankası', 15, 25, [2, 4], '19:20'],
      ['Coğrafya', 'Soru Bankası', 15, 25, [2, 4], '19:55']] },
  { slug: 'kpss', ad: 'KPSS GY-GK Haftalık Çalışma Programı', kisa: 'KPSS GY-GK', krono: 'odakli',
    not: 'Hafta içi akşam Genel Yetenek ve Genel Kültür soru bankası; Cumartesi sabah iki oturumluk tam deneme. Çalışanlara uygun.',
    dersler: [
      ['Genel Yetenek', 'Soru Bankası', 30, 30, HI, '19:00'], ['Genel Kültür', 'Soru Bankası', 30, 30, HI, '19:40'],
      ['Genel Yetenek', 'Branş Denemesi', 60, 60, [6], '10:00'], ['Genel Kültür', 'Branş Denemesi', 60, 60, [6], '11:30']] },
];

// ───────────── Ortak parçalar ─────────────
// Çıkartmalar üst menüde yok (2026-11-29): ana sayfa Krono bölümü + alt bilgi + net sonrası satır
const MENU = [
  ['/net-hesaplama/', 'Net & Puan'], // 2026-12-11: önce doğrudan YKS'ye gidiyordu → sınav seçimi
  ['/hoca-rehberi/', 'Hoca Rehberi'],
  ['/sinav-takvimi-2027/', 'Sınav Takvimi'],
  ['/calisma-programi/', 'Çalışma Programları'],
  ['/yks-kac-gun-kaldi/', 'Geri Sayım'],
  ['/#kimler', 'Veli & Koç'],
];
const ARACLAR = [
  ['/yks-net-hesaplama/', 'YKS Net Hesaplama', 'TYT · AYT · YDT', '🧮'],
  ['/lgs-net-hesaplama/', 'LGS Net Hesaplama', '3 yanlış 1 doğru', '🧮'],
  ['/kpss-net-hesaplama/', 'KPSS Net Hesaplama', 'Genel Yetenek · Genel Kültür', '🧮'],
  ['/yks-kac-gun-kaldi/', 'YKS\'ye Kaç Gün Kaldı?', '19 Haziran 2027', '⏳'],
  ['/lgs-kac-gun-kaldi/', 'LGS\'ye Kaç Gün Kaldı?', '13 Haziran 2027', '⏳'],
  ['/kpss-kac-gun-kaldi/', 'KPSS\'ye Kaç Gün Kaldı?', '12 Eylül 2027', '⏳'],
  ['/tus-net-hesaplama/', 'TUS Net Hesaplama', 'Temel · Klinik Tıp Bilimleri', '🧮'],
  ['/tus-kac-gun-kaldi/', 'TUS\'a Kaç Gün Kaldı?', '27 Mart 2027', '⏳'],
  ['/dus-net-hesaplama/', 'DUS Net Hesaplama', 'Temel · Klinik Bilimler', '🧮'],
  ['/dus-kac-gun-kaldi/', 'DUS\'a Kaç Gün Kaldı?', '24 Ekim 2027', '⏳'],
];

function sablon({ yol, baslik, aciklama, govde, ld = [], kampanya = 'site', tamGenislik = false }) {
  const url = SITE + yol;
  const secili = (h) => h === '/net-hesaplama/' ? yol.endsWith('net-hesaplama/') : !h.includes('#') && yol.startsWith(h);
  const menu = MENU.map(([h, ad]) => `<a href="${h}"${secili(h) ? ' aria-current="page"' : ''}>${ad}</a>`).join('');
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${kacis(baslik)}</title>
<meta name="description" content="${kacis(aciklama)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="max-image-preview:large">
<meta name="theme-color" content="#7c3aed">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/img/krononet-ikon-192.png">
<link rel="apple-touch-icon" href="/img/krononet-ikon-192.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="Krononet">
<meta property="og:title" content="${kacis(baslik)}">
<meta property="og:description" content="${kacis(aciklama)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/img/paylas-krono.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=${cssSurum}">
${ld.filter(Boolean).map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n')}
</head>
<body>
<header class="nav"><div class="wrap">
  <a class="marka" href="/"><i>K</i>Krononet</a>
  <nav class="menu" aria-label="Ana menü">${menu}</nav>
  <a class="btn" href="${play(kampanya + '-menu')}">Uygulamayı İndir</a>
  <details class="hamburger"><summary aria-label="Menü">☰</summary><nav>${menu}<a href="${play(kampanya + '-menu')}"><b style="color:var(--accent)">▶ Uygulamayı İndir</b></a></nav></details>
</div></header>
${tamGenislik ? govde : `<main class="wrap">${govde}</main>`}
<footer><div class="wrap">
  <div class="sutun">
    <div><a class="marka" href="/"><i>K</i>Krononet</a><p>YKS, LGS, KPSS, TUS ve DUS öğrencileri için deneme programı, alarm ve net takibi. Öğrenciye ve veliye ücretsiz.</p><div class="sosyal"><a href="https://www.youtube.com/@Krononet_App" rel="me noopener" target="_blank" aria-label="Krononet YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.7 3.1-5.7 3.1z"/></svg>YouTube</a><a href="https://www.instagram.com/krononet.app/" rel="me noopener" target="_blank" aria-label="Krononet Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.9a4.9 4.9 0 1 0 0 9.8 4.9 4.9 0 0 0 0-9.8zm0 8.1a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zm5.1-9.4a1.2 1.2 0 1 0 0 2.3 1.2 1.2 0 0 0 0-2.3z"/></svg>Instagram</a></div></div>
    <div><h4>Araçlar</h4>${ARACLAR.map(([h, ad]) => `<a href="${h}">${ad}</a>`).join('')}</div>
    <div><h4>Programlar</h4><a href="/sinav-takvimi-2027/">2027 Sınav Takvimi</a><a href="/mebi-deneme-takvimi/">MEBİ Deneme Takvimi</a>${PROGRAMLAR.map((p) => `<a href="/calisma-programi/${p.slug}/">${p.kisa} Çalışma Programı</a>`).join('')}</div>
    <div><h4>Krononet</h4><a href="${play(kampanya + '-alt')}">Google Play'den İndir</a><a href="/#kimler">Veliler ve Koçlar</a><a href="/privacy.html">Gizlilik Politikası</a><a href="/hesap-silme.html">Hesap ve Veri Silme</a><a href="/kullanim-sartlari.html">Kullanım Şartları</a><a href="/hoca-rehberi/">Hoca Rehberi · Krono Seçkisi</a><a href="/krono-cikartma/">Krono Çıkartmaları</a><a href="/iletisim/">İletişim, Reklam ve İş Birliği</a></div>
  </div>
  <div class="alt"><span>© 2026 Krononet · Türkiye</span><span>destek@krononet.com</span></div>
</div></footer>
<script src="/assets/hesap.js?v=${hesapSurum}" defer></script>
<script src="/assets/sayac.js?v=${sayacSurum}" defer></script>
</body>
</html>
`;
}

const yolHaritasi = (parcalar) => {
  const html = `<div class="yol"><a href="/">Ana sayfa</a>${parcalar.map(([h, ad]) => ` › ${h ? `<a href="${h}">${ad}</a>` : ad}`).join('')}</div>`;
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['/', 'Ana sayfa'], ...parcalar].map(([h, ad], i) => ({ '@type': 'ListItem', position: i + 1, name: ad, ...(h ? { item: SITE + h } : {}) })) };
  return { html, ld };
};
const baslikBlok = (h1, alt, krono) => `<div class="baslik">${krono ? `<img src="/img/${krono}.webp" alt="" width="104" height="104">` : ''}<div><h1>${h1}</h1>${alt ? `<p>${alt}</p>` : ''}</div></div>`;
const cta = (kampanya, b = 'Netlerini her seferinde yeniden hesaplama', s = 'Deneme saatini kur, alarm gelsin, netini gir. Krononet gelişimini senin yerine takip etsin.') =>
  `<div class="cta"><img src="/img/filiz.webp" alt="" width="96" height="96" loading="lazy"><div><b>${b}</b><span>${s}</span><a class="btn beyaz" href="${play(kampanya)}">▶ Google Play'den ücretsiz indir</a></div></div>`;
const sssBlok = (sss) => sss.length ? `<section class="dar" style="padding:20px 0 10px"><h2 style="font-size:24px;margin-bottom:14px">Sık sorulanlar</h2>${sss.map(([s, c]) => `<details class="sss"><summary>${s}</summary><p>${c}</p></details>`).join('')}</section>` : '';
const sssLd = (sss) => sss.length && { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: sss.map(([s, c]) => ({ '@type': 'Question', name: s, acceptedAnswer: { '@type': 'Answer', text: c.replace(/<[^>]+>/g, '') } })) };
const kutular = (liste, sinif = 'i3') => `<div class="izgara ${sinif}">${liste.map(([h, ad, a, ik]) => `<a class="kutu" href="${h}"><div class="ikon">${ik}</div><b>${ad}</b><span>${a}</span></a>`).join('')}</div>`;
const digerAraclar = (yol) => `<section style="padding:30px 0"><h2 style="font-size:24px">Diğer ücretsiz araçlar</h2>${kutular(ARACLAR.filter(([h]) => h !== yol))}</section>`;
const webApp = (ad, url) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name: ad, url, applicationCategory: 'EducationalApplication', operatingSystem: 'Any', inLanguage: 'tr', offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' } });

const SAYFALAR = [];
// ───────────── Ana sayfa kayan yazı (26 Ara) ─────────────
// Yalnız ana sayfada (net hesaplama sayfalarında gelisim ölçümü sürüyor, karışmasın).
// Yalnız Play'de olan ve telefonda görülmüş yenilikler. Sayı aşağı yuvarlanır, tarihle yazılır.
const KAYAN_YAZI = [
  ['📲', '3.000+ indirme', 'Aralık 2026', null],
  ['🤝', 'Takım Kurduk', 'koçuna bağlan', null],
  ['📊', 'Gelişim Raporu', 'yenilendi', null],
  ['🎙️', 'Alarmda dersin adını Krono söylüyor', 'yeni', null],
  ['⏳', 'Krono Odak', '25 dakika', null],
  ['🥔', 'Krono kartı', 'paylaş', null],
  ['📺', 'Krono Seçkisi', '38 ders · 89 hoca', '/hoca-rehberi/'],
  ['🧮', 'Net hesaplama', 'TYT · LGS · KPSS · TUS · DUS', '/net-hesaplama/'],
];
const kayanYazi = () => {
  const oge = (gizli) => KAYAN_YAZI.map(([e, a, b, h]) =>
    `<a class="kay-oge" href="${h || play('ana-kayan')}"${gizli ? ' tabindex="-1"' : ''}><span aria-hidden="true">${e}</span><b>${a}</b><span class="kay-ok" aria-hidden="true">▲</span><span class="kay-alt">${b}</span></a>`).join('');
  return `<div class="kayan" aria-label="Yenilikler"><div class="kay-iz"><div class="kay-set">${oge(false)}</div><div class="kay-set" aria-hidden="true">${oge(true)}</div></div></div>`;
};


// ───────────── Araç sayfaları ─────────────
// Net girilince görünen küçük çıkartma satırı (sonuç hesaplanmadan gizli)
const netCikartma = `<p class="krono-cik" hidden><a href="/krono-cikartma/">Netini hesapladın, şimdi Krono'yu kap 🥔 →</a></p>
<script>document.addEventListener('input',function(e){if(!e.target.matches('.kart input'))return;var p=document.querySelector('.krono-cik');if(p&&e.target.value!=='')p.hidden=false;});</script>`;
function aracSayfasi({ yol, baslik, aciklama, h1, alt, krono, kampanya, arac, sss }) {
  const y = yolHaritasi([[null, h1.replace(/\?$/, '')]]);
  SAYFALAR.push({ yol, baslik, aciklama, kampanya, ld: [webApp(h1, SITE + yol), sssLd(sss), y.ld],
    govde: `${y.html}${baslikBlok(h1, alt, krono)}<div class="dar"><div class="kart">${arac}</div>${/net-hesaplama/.test(yol) ? netCikartma : ''}${cta(kampanya)}</div>${sssBlok(sss)}${digerAraclar(yol)}` });
}
const sayacHtml = (iso, satir) => `<div class="sayac" data-sayac="${iso}"><div><b data-k="gun">–</b><span>gün</span></div><div><b data-k="saat">–</b><span>saat</span></div><div><b data-k="dk">–</b><span>dakika</span></div><div><b data-k="sn">–</b><span>saniye</span></div></div>
<div class="ekstra"><div><b data-k="hafta">–</b><span>hafta</span></div><div><b data-k="pazar">–</b><span>Pazar = deneme günü</span></div></div><p class="tarih">${satir}</p>`;

aracSayfasi({ yol: '/yks-net-hesaplama/', h1: 'YKS Net ve Puan Hesaplama', krono: 'sinav', kampanya: 'yks-net',
  baslik: 'YKS Net ve Puan Hesaplama 2027 – TYT, AYT Puan Hesapla | Krononet',
  aciklama: 'TYT, AYT ve YDT netini ders ders hesapla, yaklaşık TYT, SAY, EA ve SÖZ puanını gör. 4 yanlış 1 doğruyu götürür; ÖSYM 2026 verileriyle.',
  alt: 'TYT, AYT ve YDT · 4 yanlış 1 doğruyu götürür', arac: '<div data-sinavlar="tyt,ayt,ydt"></div>',
  sss: [
    ['YKS net nasıl hesaplanır?', 'Net = Doğru − (Yanlış ÷ 4). Örneğin 30 doğru 8 yanlış yaptıysan netin 30 − 2 = 28 olur. Boş bıraktığın sorular netini etkilemez.'],
    ['TYT\'de kaç yanlış bir doğruyu götürür?', 'TYT, AYT ve YDT\'de 4 yanlış 1 doğruyu götürür.'],
    ['AYT alan netleri nasıl çıkıyor?', 'Sayısal = Matematik + Fen Bilimleri; Eşit Ağırlık = Matematik + Türk Dili ve Edebiyatı–Sosyal Bilimler 1; Sözel = Türk Dili ve Edebiyatı–Sosyal Bilimler 1 + Sosyal Bilimler 2 testlerinin netleridir.'],
    ['TYT\'de hangi dersten kaç soru var?', 'Türkçe 40, Sosyal Bilimler 20 (Tarih 5, Coğrafya 5, Felsefe 5, Din Kültürü 5), Temel Matematik 40, Fen Bilimleri 20 (Fizik 7, Kimya 7, Biyoloji 6). Toplam 120 soru.'],
    ['AYT\'de hangi dersten kaç soru var?', 'Matematik 40; Fen Bilimleri 40 (Fizik 14, Kimya 13, Biyoloji 13); Türk Dili ve Edebiyatı–Sosyal Bilimler 1 40 (Edebiyat 24, Tarih-1 10, Coğrafya-1 6); Sosyal Bilimler 2 40 (Tarih-2 11, Coğrafya-2 11, Felsefe Grubu 12, Din Kültürü 6).'],
    ['Bu araç puanımı da hesaplıyor mu?', 'Yaklaşık olarak evet. TYT puanın TYT netlerinden; SAY, EA ve SÖZ puanların AYT netlerinle birlikte TYT sekmesine girdiğin netlerden çıkar. Hesap, ÖSYM\'nin 2026 YKS sayısal bilgileri ve kılavuzdaki ağırlıklarla yapılır; diploma notu (OBP) eklenmez. Gerçek puan o yılın ortalamalarına göre değiştiği için birkaç puan sapabilir.'],
    ['Girdiğim netler kaydediliyor mu?', 'Yalnızca kendi tarayıcında durur, hiçbir yere gönderilmez. Denemelerinin geçmişini tutmak istersen Krononet uygulamasını kullanabilirsin.']] });

aracSayfasi({ yol: '/lgs-net-hesaplama/', h1: 'LGS Net ve Puan Hesaplama', krono: 'sinav', kampanya: 'lgs-net',
  baslik: 'LGS Net ve Puan Hesaplama 2027 – 3 Yanlış 1 Doğru | Krononet',
  aciklama: 'LGS netini ders ders hesapla, yaklaşık LGS puanını gör: Türkçe, Matematik, Fen, İnkılap, Din ve İngilizce. 3 yanlış 1 doğruyu götürür.',
  alt: '90 soru · 3 yanlış 1 doğruyu götürür', arac: '<div data-sinavlar="lgs"></div>',
  sss: [
    ['LGS net nasıl hesaplanır?', 'Net = Doğru − (Yanlış ÷ 3). Örneğin Matematikte 15 doğru 3 yanlış yaptıysan netin 15 − 1 = 14 olur. Boş bıraktığın sorular netini etkilemez.'],
    ['LGS\'de kaç yanlış bir doğruyu götürür?', '3 yanlış 1 doğruyu götürür.'],
    ['LGS\'de hangi dersten kaç soru var?', 'Sözel bölüm (75 dakika): Türkçe 20, T.C. İnkılap Tarihi 10, Din Kültürü 10, Yabancı Dil 10. Sayısal bölüm (80 dakika): Matematik 20, Fen Bilimleri 20. Toplam 90 soru.'],
    ['Bu araç LGS puanımı hesaplıyor mu?', 'Yaklaşık olarak evet; bütün netler tam olunca 500 çıkar. Gerçek LGS puanı MEB\'in o yılki ortalama ve standart sapmasına göre hesaplandığı için birkaç puan sapabilir.'],
    ['Girdiğim netler kaydediliyor mu?', 'Yalnızca kendi tarayıcında durur, hiçbir yere gönderilmez.']] });

aracSayfasi({ yol: '/kpss-net-hesaplama/', h1: 'KPSS Net ve Puan Hesaplama', krono: 'odakli', kampanya: 'kpss-net',
  baslik: 'KPSS Net ve Puan Hesaplama – Genel Yetenek, Genel Kültür | Krononet',
  aciklama: 'KPSS GY-GK netini ders ders hesapla, yaklaşık P3 puanını gör: Türkçe, Matematik, Tarih, Coğrafya, Vatandaşlık, Güncel. 4 yanlış 1 doğruyu götürür.',
  alt: 'Genel Yetenek + Genel Kültür · 4 yanlış 1 doğru', arac: '<div data-sinavlar="kpss"></div>',
  sss: [
    ['KPSS net nasıl hesaplanır?', 'Net = Doğru − (Yanlış ÷ 4). Boş bıraktığın sorular netini etkilemez.'],
    ['KPSS GY-GK\'da hangi dersten kaç soru var?', 'Genel Yetenek: Türkçe 30, Matematik 30. Genel Kültür: Tarih 27, Coğrafya 18, Vatandaşlık 9, Güncel Bilgiler 6. Toplam 120 soru.'],
    ['Bu araç KPSS puanımı hesaplıyor mu?', 'Yaklaşık P3 puanını gösterir. Gerçek puan ÖSYM tarafından o yılın ortalamalarına göre standart puanla hesaplandığı için birkaç puan sapabilir.']] });

aracSayfasi({ yol: '/yks-kac-gun-kaldi/', h1: 'YKS\'ye kaç gün kaldı?', krono: 'odakli', kampanya: 'yks-sayac',
  baslik: 'YKS\'ye Kaç Gün Kaldı? 2027 YKS Geri Sayım | Krononet',
  aciklama: '2027 YKS\'ye kaç gün kaldı? TYT 19 Haziran 2027 Cumartesi, AYT ve YDT 20 Haziran 2027 Pazar. Gün, saat, dakika ve kalan deneme Pazarı.',
  alt: 'TYT · 19 Haziran 2027 Cumartesi', arac: sayacHtml('2027-06-19T10:15:00+03:00', 'TYT 19 Haziran 2027 Cumartesi · AYT ve YDT 20 Haziran 2027 Pazar'),
  sss: [
    ['2027 YKS ne zaman?', 'ÖSYM\'nin 2027 takvimine göre TYT 19 Haziran 2027 Cumartesi, AYT ve YDT 20 Haziran 2027 Pazar günü yapılacak.'],
    ['2027 YKS başvuruları ne zaman?', 'Başvurular 4 Şubat – 2 Mart 2027, geç başvuru 16–18 Mart 2027. Sonuçlar 21 Temmuz 2027. Tüm sınavlar için <a href="/sinav-takvimi-2027/">2027 sınav takvimine</a> bak.'],
    ['Kalan sürede kaç deneme çözebilirim?', 'Sayaçtaki Pazar sayısı, haftada bir genel deneme çözersen kaç deneme yapabileceğini gösterir. Hafta içi için <a href="/calisma-programi/tyt/">TYT haftalık çalışma programına</a> göz at.']] });

aracSayfasi({ yol: '/lgs-kac-gun-kaldi/', h1: 'LGS\'ye kaç gün kaldı?', krono: 'odakli', kampanya: 'lgs-sayac',
  baslik: 'LGS\'ye Kaç Gün Kaldı? 2027 LGS Geri Sayım | Krononet',
  aciklama: '2027 LGS\'ye kaç gün kaldı? MEB takvimine göre LGS 13 Haziran 2027 Pazar. Gün, saat, dakika ve kalan deneme Pazarı.',
  alt: '13 Haziran 2027 Pazar', arac: sayacHtml('2027-06-13T09:30:00+03:00', 'LGS merkezi sınavı · 13 Haziran 2027 Pazar'),
  sss: [
    ['2027 LGS ne zaman?', 'MEB\'in 2027 sınav takvimine göre LGS 13 Haziran 2027 Pazar günü yapılacak.'],
    ['LGS kaç soru, kaç dakika?', 'Sözel bölüm 50 soru 75 dakika, sayısal bölüm 40 soru 80 dakika. Toplam 90 soru.'],
    ['Kalan sürede nasıl çalışmalıyım?', 'Her gün Matematik, gün aşırı Türkçe ve Fen düzenli bir başlangıçtır. Hazır <a href="/calisma-programi/lgs/">LGS haftalık çalışma programına</a> bak.']] });

aracSayfasi({ yol: '/kpss-kac-gun-kaldi/', h1: 'KPSS\'ye kaç gün kaldı?', krono: 'odakli', kampanya: 'kpss-sayac',
  baslik: 'KPSS\'ye Kaç Gün Kaldı? 2027 KPSS Geri Sayım | Krononet',
  aciklama: '2027 KPSS Genel Yetenek–Genel Kültür oturumuna kaç gün kaldı? ÖSYM takvimine göre 12 Eylül 2027 Pazar.',
  alt: 'GY-GK · 12 Eylül 2027 Pazar', arac: sayacHtml('2027-09-12T10:15:00+03:00', 'KPSS Genel Yetenek–Genel Kültür · 12 Eylül 2027 Pazar'),
  sss: [
    ['2027 KPSS ne zaman?', 'ÖSYM\'nin 2027 takvimine göre KPSS Lisans Genel Yetenek–Genel Kültür 12 Eylül 2027 Pazar, Alan Bilgisi 18–19 Eylül 2027. Başvurular 8–19 Temmuz 2027.'],
    ['KPSS\'ye nasıl çalışmalıyım?', 'Hafta içi akşam kısa soru bankası testleri, hafta sonu tam deneme iyi bir düzendir. <a href="/calisma-programi/kpss/">KPSS haftalık çalışma programına</a> bak.']] });

// TUS: ÖSYM 2026-TUS 1. Dönem kılavuzu md. 1.3 (TTBT 10.15, KTBT 14.45; 100'er soru, 135'er dk; yanlışın 1/4'ü düşülür).
aracSayfasi({ yol: '/tus-net-hesaplama/', h1: 'TUS Net Hesaplama', krono: 'odakli', kampanya: 'tus-net',
  baslik: 'TUS Net Hesaplama 2027 – Temel ve Klinik Tıp Bilimleri | Krononet',
  aciklama: 'TUS netini hesapla: Temel Tıp Bilimleri ve Klinik Tıp Bilimleri testleri, 100\'er soru. 4 yanlış 1 doğruyu götürür.',
  alt: 'Temel + Klinik Tıp Bilimleri · 4 yanlış 1 doğru', arac: '<div data-sinavlar="tus"></div>',
  sss: [
    ['TUS net nasıl hesaplanır?', 'Net = Doğru − (Yanlış ÷ 4). Örneğin Temel Tıp\'ta 70 doğru 20 yanlış yaptıysan netin 70 − 5 = 65 olur. Boş bıraktığın sorular netini etkilemez.'],
    ['TUS kaç soru, kaç dakika?', 'İki test var: Temel Tıp Bilimleri Testi (sabah) ve Klinik Tıp Bilimleri Testi (öğleden sonra). Her biri 100 soru ve 135 dakika.'],
    ['Bu araç TUS puanımı hesaplıyor mu?', 'Hayır. TUS puanı, her testin ham puanı standart puana çevrilip ağırlıklandırılarak ÖSYM tarafından hesaplanır. Bu araç yalnızca neti hesaplar.'],
    ['Girdiğim netler kaydediliyor mu?', 'Yalnızca kendi tarayıcında durur, hiçbir yere gönderilmez.']] });

// DUS (26 Ara 2026): ÖSYM 2026-DUS kılavuzu (10.15, 150 dk; Temel Bilimler 40 + Klinik Bilimler 80; yanlışın 1/4'ü düşülür).
// 2027 takviminde tek DUS: 24 Ekim 2027 (başvuru 7–15 Eylül, sonuç 18 Kasım).
aracSayfasi({ yol: '/dus-net-hesaplama/', h1: 'DUS Net Hesaplama', krono: 'odakli', kampanya: 'dus-net',
  baslik: 'DUS Net Hesaplama 2027 – Temel ve Klinik Bilimler | Krononet',
  aciklama: 'DUS netini hesapla: Temel Bilimler 40, Klinik Bilimler 80 soru. 4 yanlış 1 doğruyu götürür.',
  alt: 'Temel 40 + Klinik 80 soru · 4 yanlış 1 doğru', arac: '<div data-sinavlar="dus"></div>',
  sss: [
    ['DUS net nasıl hesaplanır?', 'Net = Doğru − (Yanlış ÷ 4). Örneğin Klinik Bilimler\'de 60 doğru 12 yanlış yaptıysan netin 60 − 3 = 57 olur. Boş bıraktığın sorular netini etkilemez.'],
    ['DUS kaç soru, kaç dakika?', 'Tek oturum, 150 dakika: Temel Bilimler Testi 40 soru, Klinik Bilimler Testi 80 soru, toplam 120 soru.'],
    ['Bu araç DUS puanımı hesaplıyor mu?', 'Hayır. DUS puanı, ham puanlar standart puana çevrilerek ÖSYM tarafından hesaplanır. Bu araç yalnızca neti hesaplar.'],
    ['Girdiğim netler kaydediliyor mu?', 'Yalnızca kendi tarayıcında durur, hiçbir yere gönderilmez.']] });

aracSayfasi({ yol: '/dus-kac-gun-kaldi/', h1: 'DUS\'a kaç gün kaldı?', krono: 'odakli', kampanya: 'dus-sayac',
  baslik: 'DUS\'a Kaç Gün Kaldı? 2027 DUS Geri Sayım | Krononet',
  aciklama: '2027 DUS\'a kaç gün kaldı? ÖSYM takvimine göre 24 Ekim 2027 Pazar. Başvuru 7–15 Eylül, sonuç 18 Kasım.',
  alt: '24 Ekim 2027 Pazar', arac: sayacHtml('2027-10-24T10:15:00+03:00', 'DUS · 24 Ekim 2027 Pazar · 10.15'),
  sss: [
    ['2027 DUS ne zaman?', 'ÖSYM\'nin 2027 takvimine göre 24 Ekim 2027 Pazar. Başvurular 7–15 Eylül 2027, sonuçlar 18 Kasım 2027.'],
    ['DUS kaç soru, kaç dakika?', 'Temel Bilimler 40 ve Klinik Bilimler 80 soru, tek oturumda 150 dakika. Netini <a href="/dus-net-hesaplama/">DUS net hesaplama</a> ile bul.'],
    ['Tarihler kesin mi?', 'Tarihler ÖSYM\'nin 28 Ekim 2026\'da yayımladığı 2027 takvimine dayanır. Başvuru öncesi <a href="https://www.osym.gov.tr" rel="nofollow">osym.gov.tr</a> duyurularını kontrol et. Tüm sınavlar için <a href="/sinav-takvimi-2027/">2027 sınav takvimine</a> bak.']] });

aracSayfasi({ yol: '/tus-kac-gun-kaldi/', h1: 'TUS\'a kaç gün kaldı?', krono: 'odakli', kampanya: 'tus-sayac',
  baslik: 'TUS\'a Kaç Gün Kaldı? 2027 TUS Geri Sayım | Krononet',
  aciklama: '2027 TUS 1. dönemine kaç gün kaldı? ÖSYM takvimine göre 27 Mart 2027 Cumartesi; 2. dönem 22 Ağustos 2027 Pazar.',
  alt: '1. Dönem · 27 Mart 2027 Cumartesi', arac: sayacHtml('2027-03-27T10:15:00+03:00', 'TUS 1. Dönem · 27 Mart 2027 Cumartesi · 2. Dönem 22 Ağustos 2027 Pazar'),
  sss: [
    ['2027 TUS ne zaman?', 'ÖSYM\'nin 2027 takvimine göre 1. dönem 27 Mart 2027 Cumartesi (başvuru 2–10 Şubat, sonuç 22 Nisan), 2. dönem 22 Ağustos 2027 Pazar (başvuru 5–13 Temmuz, sonuç 16 Eylül).'],
    ['TUS kaç soru, kaç dakika?', 'Temel Tıp Bilimleri ve Klinik Tıp Bilimleri olmak üzere iki test; her biri 100 soru, 135 dakika. Netini <a href="/tus-net-hesaplama/">TUS net hesaplama</a> ile bul.'],
    ['Tarihler kesin mi?', 'Tarihler ÖSYM\'nin 28 Ekim 2026\'da yayımladığı 2027 takvimine dayanır. Başvuru öncesi <a href="https://www.osym.gov.tr" rel="nofollow">osym.gov.tr</a> duyurularını kontrol et. Tüm sınavlar için <a href="/sinav-takvimi-2027/">2027 sınav takvimine</a> bak.']] });

// ───────────── Sınav takvimi ─────────────
{
  const yol = '/sinav-takvimi-2027/';
  const y = yolHaritasi([[null, '2027 Sınav Takvimi']]);
  const satirlar = TAKVIM.map(([ad, kat, kurum, s, s2, b1, b2, sonuc, not, link]) => {
    const sinavYazi = s2 ? `${s.slice(8).replace(/^0/, '')}–${tarihYaz(s2)}` : tarihYaz(s);
    const adHtml = link ? `<a href="${link}">${ad}</a>` : ad;
    return `<tr data-kat="${kat}"><td><b>${adHtml}<span class="kurum${kurum === 'MEB' ? ' meb' : ''}">${kurum}</span></b>${not ? `<small>${not}</small>` : ''}</td>
<td data-b="Sınav"><b>${sinavYazi}</b></td><td data-b="Başvuru">${aralik(b1, b2)}</td><td data-b="Sonuç">${sonuc ? tarihYaz(sonuc, false) : '—'}</td><td data-b="Kalan" class="kalan" data-kalan="${s}">–</td></tr>`;
  }).join('\n');
  const filtre = `<div class="filtre" data-filtre><button type="button" aria-pressed="true" data-k="">Tümü</button>${Object.entries(KATEGORI).map(([k, ad]) => `<button type="button" aria-pressed="false" data-k="${k}">${ad}</button>`).join('')}</div>`;
  const olaylar = TAKVIM.map(([ad, , kurum, s, s2]) => ({ '@context': 'https://schema.org', '@type': 'Event', name: `2027 ${ad}`, startDate: s, endDate: s2 || s,
    eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: 'Türkiye geneli sınav merkezleri', address: { '@type': 'PostalAddress', addressCountry: 'TR' } },
    organizer: { '@type': 'Organization', name: kurum === 'MEB' ? 'Millî Eğitim Bakanlığı' : 'ÖSYM', url: kurum === 'MEB' ? 'https://www.meb.gov.tr' : 'https://www.osym.gov.tr' } }));
  const sss = [
    ['2027 YKS ne zaman?', 'TYT 19 Haziran 2027 Cumartesi, AYT ve YDT 20 Haziran 2027 Pazar. Başvurular 4 Şubat – 2 Mart 2027, sonuçlar 21 Temmuz 2027.'],
    ['2027 LGS ne zaman?', 'MEB takvimine göre 13 Haziran 2027 Pazar. Başvuru ve sonuç tarihleri LGS kılavuzuyla açıklanacak.'],
    ['2027 KPSS ne zaman?', 'KPSS Lisans Genel Yetenek–Genel Kültür 12 Eylül 2027, Alan Bilgisi 18–19 Eylül 2027. Başvurular 8–19 Temmuz 2027. KPSS Önlisans ve Ortaöğretim iki yılda bir yapıldığı için 2027 takviminde yok.'],
    ['2027 TUS ne zaman?', '1. dönem 27 Mart 2027, 2. dönem 22 Ağustos 2027.'],
    ['2027 DUS ne zaman?', '24 Ekim 2027 Pazar. Başvurular 7–15 Eylül, sonuçlar 18 Kasım 2027.'],
    ['Tarihler kesin mi?', 'Tarihler ÖSYM\'nin 28 Ekim 2026\'da ve MEB\'in 30 Ekim 2026\'da yayımladığı 2027 takvimlerine dayanır. Kurumlar takvimi güncelleyebilir; başvuru öncesi <a href="https://www.osym.gov.tr" rel="nofollow">osym.gov.tr</a> ve <a href="https://www.meb.gov.tr" rel="nofollow">meb.gov.tr</a> duyurularını kontrol et.']];
  SAYFALAR.push({ yol, kampanya: 'takvim',
    baslik: '2027 Sınav Takvimi – YKS, LGS, KPSS, ALES, TUS, DUS Tarihleri | Krononet',
    aciklama: '2027 ÖSYM ve MEB sınav takvimi: YKS 19-20 Haziran, LGS 13 Haziran, KPSS 12 Eylül, TUS, DUS, ALES, DGS, YDS. Başvuru ve sonuç tarihleri, kaç gün kaldı.',
    ld: [sssLd(sss), y.ld, ...olaylar],
    govde: `${y.html}${baslikBlok('2027 Sınav Takvimi', 'ÖSYM ve MEB · sınav, başvuru ve sonuç tarihleri', 'odakli')}
${filtre}
<table class="takvim"><thead><tr><th>Sınav</th><th>Sınav tarihi</th><th>Başvuru</th><th>Sonuç</th><th>Kalan</th></tr></thead><tbody>
${satirlar}
</tbody></table>
<p style="color:var(--dim2);font-size:13px;margin-top:10px">Kaynak: ÖSYM 2027 Yılı Sınav Takvimi (28.10.2026) ve MEB 2027 Sınav Uygulama Takvimi (30.10.2026). Kurumlar değişiklik yapabilir.</p>
<p style="margin-top:14px"><a href="/mebi-deneme-takvimi/"><b>📝 MEBİ Türkiye geneli deneme takvimi (YKS · LGS) →</b></a></p>
<div class="dar">${cta('takvim', 'Başvuru ve sınav gününü Krono hatırlatsın 📲', 'Başvuru başlarken, son günden önce ve MEBİ deneme haftalarında Krono haber verir. Öğrenciye ücretsiz.')}</div>
${sssBlok(sss)}${digerAraclar(yol)}` });
}

// ───────────── MEBİ deneme takvimi ─────────────
// Kaynak: MEB ilçe/okul siteleri + eğitim haberleri (2026-12-04 derlendi). YALNIZ kaynakların aynı verdiği tarihler;
// çelişkili olanlar (YKS 10-11, LGS 2-5-6-8-10) bilerek yok (kullanıcı kararı). Krononet/scripts/resmi_takvim.sql 'mebi' satırlarıyla uyumlu tut.
const MEBI = {
  yks: [['2026-09-21', '2026-09-27'], ['2026-10-12', '2026-10-18'], ['2026-11-09', '2026-11-15'], ['2026-12-14', '2026-12-20'],
    ['2027-01-11', '2027-01-17'], ['2027-02-15', '2027-02-21'], ['2027-03-15', '2027-03-21'], ['2027-04-12', '2027-04-18'],
    ['2027-05-10', '2027-05-16'], ['2027-06-07', '2027-06-13']],
  lgs: [['2026-11-02', '2026-11-08'], ['2027-01-02', '2027-01-08'], ['2027-02-02', '2027-02-08'], ['2027-04-19', '2027-04-25'],
    ['2027-05-24', '2027-05-30']],
};
{
  const yol = '/mebi-deneme-takvimi/';
  const y = yolHaritasi([['/sinav-takvimi-2027/', 'Sınav Takvimi'], [null, 'MEBİ Deneme Takvimi']]);
  const tablo = (liste, oturum) => `<table class="takvim"><thead><tr><th>Deneme haftası</th><th>Oturumlar</th><th>Kalan</th></tr></thead><tbody>
${liste.map(([a, b]) => `<tr><td><b>${aralik(a, b)} ${a.slice(0, 4)}</b></td><td data-b="Oturumlar">${oturum}</td><td data-b="Kalan" class="kalan" data-kalan="${a}" data-bitis="${b}">–</td></tr>`).join('\n')}
</tbody></table>`;
  const olaylar = [...MEBI.yks.map((x) => ['YKS', x]), ...MEBI.lgs.map((x) => ['LGS', x])].map(([s, [a, b]]) => ({
    '@context': 'https://schema.org', '@type': 'Event', name: `MEBİ ${s} Türkiye Geneli Deneme`, startDate: a, endDate: b,
    eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
    location: { '@type': 'VirtualLocation', url: 'https://mebi.eba.gov.tr' }, isAccessibleForFree: true,
    organizer: { '@type': 'Organization', name: 'Millî Eğitim Bakanlığı', url: 'https://www.meb.gov.tr' } }));
  const sss = [
    ['MEBİ nedir?', 'MEBİ, Millî Eğitim Bakanlığı\'nın YKS ve LGS hazırlık platformu. Türkiye geneli denemeleri ücretsiz ve online: <a href="https://mebi.eba.gov.tr" rel="nofollow">mebi.eba.gov.tr</a>.'],
    ['MEBİ denemesi ne zaman çözülür?', 'Her deneme bir hafta açık kalır. Tablodaki hafta içinde istediğin gün çözebilirsin.'],
    ['Bu listede neden bazı denemeler yok?', 'Yalnız kaynakların aynı verdiği tarihleri yazdık. Eksik haftalar için <a href="https://mebi.eba.gov.tr" rel="nofollow">mebi.eba.gov.tr</a> duyurularına bak.'],
    ['Netimi nereye yazayım?', 'Krononet\'e gir, netini kaydet: hangi derste ilerlediğini grafikte gör.']];
  SAYFALAR.push({ yol, kampanya: 'mebi',
    baslik: 'MEBİ Deneme Takvimi 2026-2027 – YKS ve LGS Türkiye Geneli | Krononet',
    aciklama: 'MEBİ 2026-2027 YKS ve LGS Türkiye geneli deneme tarihleri: ücretsiz, online deneme haftaları ve kalan gün. Sıradaki MEBİ denemesi ne zaman?',
    ld: [sssLd(sss), y.ld, ...olaylar],
    govde: `${y.html}${baslikBlok('MEBİ Deneme Takvimi', 'YKS ve LGS · ücretsiz Türkiye geneli denemeler · 2026-2027', 'sinav')}
<div class="mebi-acik" hidden data-haftalar='${JSON.stringify([...MEBI.yks.map(([a, b]) => ['YKS', a, b, '/yks-net-hesaplama/']), ...MEBI.lgs.map(([a, b]) => ['LGS', a, b, '/lgs-net-hesaplama/'])])}'></div>
<div class="dar">${cta('mebi', 'MEBİ haftası gelince Krono haber versin 📲', 'Deneme haftası açılmadan Krono hatırlatır. Öğrenciye ücretsiz.')}</div>
<h2 style="font-size:24px;margin:26px 0 12px">MEBİ YKS denemeleri</h2>
${tablo(MEBI.yks, 'TYT · AYT · YDT')}
<h2 style="font-size:24px;margin:26px 0 12px">MEBİ LGS denemeleri</h2>
${tablo(MEBI.lgs, 'Sözel · Sayısal')}
<p style="color:var(--dim2);font-size:13px;margin-top:10px">Kaynak: MEB il/ilçe ve okul duyuruları (2026-2027 MEBİ deneme takvimi). Denemeler <a href="https://mebi.eba.gov.tr" rel="nofollow">mebi.eba.gov.tr</a>'de. MEB değişiklik yapabilir.</p>
${sssBlok(sss)}${digerAraclar(yol)}` });
}

// ───────────── Çalışma programları ─────────────
const KAYNAK_SINIF = { 'Branş Denemesi': 'b', 'Soru Bankası': 's', 'Fasikül': 'f' };
for (const p of PROGRAMLAR) {
  const yol = `/calisma-programi/${p.slug}/`;
  const y = yolHaritasi([['/calisma-programi/', 'Çalışma Programları'], [null, p.kisa]]);
  const testSayisi = p.dersler.reduce((t, d) => t + d[4].length, 0);
  const soru = p.dersler.reduce((t, d) => t + d[2] * d[4].length, 0);
  const dakika = p.dersler.reduce((t, d) => t + d[3] * d[4].length, 0);
  const gunler = [1, 2, 3, 4, 5, 6].map((g) => {
    const o = p.dersler.filter((d) => d[4].includes(g)).sort((a, b) => a[5].localeCompare(b[5]));
    return `<div class="gun"><h3>${GUN_ADI[g]}</h3><ul>${o.map(([ders, kaynak, s, dk, , saat]) => `<li class="${KAYNAK_SINIF[kaynak]}"><time>${saat}</time>${ders}<small>${kaynak} · ${s} soru · ${dk} dk</small></li>`).join('') || '<li><small>Serbest</small></li>'}</ul></div>`;
  }).join('');
  const sss = [
    [`${p.kisa} çalışma programı nasıl kullanılır?`, 'Her gün belirtilen saatte o dersin testini çöz, süreni tut ve netini not et. Krononet uygulamasında bu program hazır paket olarak var; tek dokunuşla kurulur, her ders için alarm kendiliğinden ayarlanır.'],
    ['Pazar neden boş?', 'Pazar dinlenme ve telafi günü. Hafta içinde kaçırdığın testleri tamamlayabilir ya da genel deneme çözebilirsin.'],
    ['Saatleri değiştirebilir miyim?', 'Evet. Okul ya da kurs saatine göre kaydırabilirsin; önemli olan her gün aynı saatte oturmak. Uygulamada her dersin saatini ayrı ayrı değiştirebilirsin.'],
    ['Hangi yayınevinin kitabını kullanmalıyım?', 'Program yayınevinden bağımsız. Elindeki branş denemesi ya da soru bankasıyla uygula; uygulamada kitabını 180+ yayınevi arasından seçebilirsin.']];
  SAYFALAR.push({ yol, kampanya: `program-${p.slug}`,
    baslik: `${p.ad} 2027 (Hazır, Ücretsiz) | Krononet`,
    aciklama: `${p.kisa} için hazır haftalık çalışma programı: hangi gün, hangi saat, hangi ders, kaç soru. Haftada ${testSayisi} test. Uygulamaya tek dokunuşla kur, alarmlar hazır.`,
    ld: [sssLd(sss), y.ld],
    govde: `${y.html}${baslikBlok(p.ad, p.not, p.krono)}
<div class="ozet"><div><b>${testSayisi}</b><span>test / hafta</span></div><div><b>${soru}</b><span>soru / hafta</span></div><div><b>${(Math.round(dakika / 6) / 10).toLocaleString('tr-TR')} saat</b><span>haftalık süre</span></div><div><b>Pazar</b><span>dinlenme</span></div></div>
<div class="hafta">${gunler}</div>
<div class="lejant">${[...new Set(p.dersler.map((d) => d[1]))].map((k) => `<span><i style="background:${{ b: '#ede4ff', s: '#fbdcec', f: '#cffafe' }[KAYNAK_SINIF[k]]}"></i>${k}</span>`).join('')}</div>
<div class="dar">${cta(`program-${p.slug}`, 'Bu program Krononet\'te hazır 📲', `İndir, kayıt ol, Hazır Program ekranında ${p.kisa} paketini seç. Her ders için alarm kendiliğinden kurulur, netlerini girdikçe gelişimini görürsün.`)}</div>
${sssBlok(sss)}
<section style="padding:30px 0"><h2 style="font-size:24px">Diğer programlar</h2>${kutular(PROGRAMLAR.filter((x) => x !== p).map((x) => [`/calisma-programi/${x.slug}/`, x.kisa, 'Haftalık çalışma programı', '📅']), 'i4')}</section>` });
}
// Net hesaplama seçimi (2026-12-11): menüdeki "Net Hesaplama" buraya gelir, sınavı öğrenci seçer
{
  const yol = '/net-hesaplama/';
  const y = yolHaritasi([[null, 'Net Hesaplama']]);
  SAYFALAR.push({ yol, kampanya: 'net-secim',
    baslik: 'Net ve Puan Hesaplama 2027 – YKS, LGS, KPSS, TUS, DUS | Krononet',
    aciklama: 'Sınavını seç, netini ders ders hesapla: YKS (TYT, AYT, YDT), LGS, KPSS, TUS ve DUS. YKS, LGS ve KPSS\'de yaklaşık puanın da çıkar. Ücretsiz.',
    ld: [y.ld],
    govde: `${y.html}${baslikBlok('Net Hesaplama', 'Hangi sınava hazırlanıyorsun?', 'sinav')}
${kutular([
  ['/yks-net-hesaplama/', 'YKS', 'TYT · AYT · YDT · puanınla', '🎯'],
  ['/lgs-net-hesaplama/', 'LGS', '3 yanlış 1 doğru · puanınla', '📖'],
  ['/kpss-net-hesaplama/', 'KPSS', 'GY · GK · P3 puanınla', '📝'],
  ['/tus-net-hesaplama/', 'TUS', 'Temel · Klinik', '🩺'],
  ['/dus-net-hesaplama/', 'DUS', 'Temel · Klinik', '🦷'],
], 'i3')}` });
}

{
  const yol = '/calisma-programi/';
  const y = yolHaritasi([[null, 'Çalışma Programları']]);
  SAYFALAR.push({ yol, kampanya: 'programlar',
    baslik: 'Hazır Haftalık Çalışma Programları – LGS, TYT, AYT, KPSS | Krononet',
    aciklama: 'LGS, TYT, AYT Sayısal, AYT Eşit Ağırlık ve KPSS için ücretsiz hazır haftalık çalışma programları. Gün gün, saat saat; uygulamaya tek dokunuşla kur.',
    ld: [y.ld],
    govde: `${y.html}${baslikBlok('Hazır Haftalık Çalışma Programları', 'Gün gün, saat saat. İster yazdır, ister uygulamaya tek dokunuşla kur.', 'sinav')}
${kutular(PROGRAMLAR.map((p) => [`/calisma-programi/${p.slug}/`, p.ad, p.not, '📅']), 'i3')}
<div class="dar">${cta('programlar', 'Programı kur, alarmlar seni çağırsın', 'Krononet her dersin saatinde alarm çalar; sen sadece masaya otur.')}</div>` });
}

// ───────────── Ana sayfa ─────────────
{
  const sss = [
    ['Krononet ücretsiz mi?', 'Öğrenciler ve veliler için tamamen ücretsiz. Eğitim koçları için ücretsiz plan ve daha fazla öğrenci için Premium plan var.'],
    ['Hangi sınavlar için kullanılır?', 'YKS (TYT ve AYT), LGS, KPSS Genel Yetenek–Genel Kültür, TUS ve DUS. Her sınavın süresi, soru sayısı ve yanlış katsayısı ayrı ayarlıdır.'],
    ['iPhone\'da var mı?', 'Şimdilik yalnızca Android\'de, Google Play\'de.'],
    ['Veli çocuğunun netlerini nasıl görür?', 'Öğrenci uygulamadaki 6 haneli davet koduyla velisini bağlar; veli kendi telefonundan ilerlemeyi takip eder.'],
    ['Koç öğrencisine nasıl program gönderir?', 'Koç bir grup kurar ve grup kodunu öğrencisiyle paylaşır. Öğrenci "Koça Bağlan" ile katılır; koçun hazırladığı program şablonu öğrencinin uygulamasına alarmlarıyla birlikte gelir.']];
  const govde = `
<section class="giris"><div class="wrap">
  <div>
    <div class="slogan">Kur, çöz, netini gör</div>
    <h1>Denemeyi <em>yarına</em> bırakma.</h1>
    <p class="alt">Deneme saatini kur, saati gelince alarm çalsın, bitince netini gir. Gelişimini Krononet takip etsin.</p>
    <div class="eylem"><a class="btn buyuk" href="${play('ana-sayfa')}">▶ Google Play'den ücretsiz indir</a><a class="btn buyuk cizgi" href="/calisma-programi/">Hazır programlar</a></div>
    <div class="cipler"><span>🎯 YKS</span><span>📖 LGS</span><span>🏛️ KPSS</span><span>🩺 TUS</span><span>🦷 DUS</span><span>Öğrenciye ücretsiz</span></div>
  </div>
  <div class="sahne">
    <div class="telefon arka" aria-hidden="true"><div class="alarm"><div class="ust">Krononet · Deneme zamanı</div><img src="/img/odakli.webp" alt="" width="118" height="118"><div class="saat">19:45</div><div class="ders">LGS · Din Kültürü</div><div class="kaynak">Branş Denemesi · 10 soru</div><div class="b1">BAŞLIYORUM</div><div class="b2">10 dk ertele</div></div></div>
    <div class="telefon on tanitim"><video id="tanitim" src="/video/krononet-tanitim.mp4?v=1" poster="/img/tanitim-kapak.webp?v=1" muted loop playsinline autoplay preload="metadata" aria-label="Krononet tanıtım videosu: alarm, kronometre, net girişi, gelişim grafiği, Hoca Rehberi, 25 dakika odak, veli takibi"></video><button class="ses" id="tanitimSes" type="button" aria-label="Sesi aç">🔇 Sesi aç</button></div>
    <script>(function(){var v=document.getElementById('tanitim'),b=document.getElementById('tanitimSes');if(!v||!b)return;
      if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause();v.controls=true;}
      b.addEventListener('click',function(){if(v.muted){v.muted=false;v.currentTime=0;v.play();b.textContent='🔊 Sesi kapat';b.setAttribute('aria-label','Sesi kapat');}else{v.muted=true;b.textContent='🔇 Sesi aç';b.setAttribute('aria-label','Sesi aç');}});})();</script>
  </div>
</div></section>
${kayanYazi()}

<section class="blok"><div class="wrap">
  <div class="ortala"><h2>Ücretsiz araçlar</h2><p class="ust-yazi">Uygulamayı indirmeden de kullanabilirsin.</p></div>
  ${kutular([...ARACLAR.slice(0, 3), ['/sinav-takvimi-2027/', '2027 Sınav Takvimi', 'YKS, LGS, KPSS, TUS, DUS', '🗓️'], ['/calisma-programi/', 'Hazır Çalışma Programları', 'LGS, TYT, AYT, KPSS', '📅'], ARACLAR[3]], 'i3')}
</div></section>

<section class="blok renkli" id="nasil"><div class="wrap">
  <div class="ortala"><h2>Dört adımda düzenli deneme</h2><p class="ust-yazi">Çalışmayı hatırlamak sana kalmasın.</p></div>
  <div class="izgara i4 adimlar">
    <div class="kutu"><b>Programını kur</b><span>Dersini, kitabını ve saatini seç ya da hazır programla tek dokunuşta başla.</span></div>
    <div class="kutu"><b>Alarm çalsın</b><span>Saati gelince tam ekran alarm. Sessiz bir bildirim değil.</span></div>
    <div class="kutu"><b>Netini gir</b><span>Kronometreyle süreni tut, doğru-yanlışını gir, netin anında hesaplansın.</span></div>
    <div class="kutu"><b>Gelişimini gör</b><span>Ders ders net yüzden, haftalık hedefin ve ilerleme grafiklerin.</span></div>
  </div>
</div></section>

<section class="blok" id="kimler"><div class="wrap">
  <div class="ortala"><h2>Öğrenci çalışır, veli ve koç takip eder</h2><p class="ust-yazi">Aynı uygulama, üç farklı rol.</p></div>
  <div class="izgara i3">
    <div class="kutu rol"><img src="/img/normal.webp" alt="" width="120" height="120" loading="lazy"><h3>Öğrenci</h3><span class="etiket">Ücretsiz</span><ul><li>Deneme programı ve alarm</li><li>Net takibi ve analiz</li><li>Hazır haftalık programlar</li><li>180+ yayınevi listesi</li></ul></div>
    <div class="kutu rol"><img src="/img/veli.webp" alt="" width="120" height="120" loading="lazy"><h3>Veli</h3><span class="etiket">Ücretsiz</span><ul><li>Çocuğunun ilerlemesini gör</li><li>Net bildirimleri</li><li>6 haneli kodla bağlan</li><li>3 öğrenciye kadar</li></ul></div>
    <div class="kutu rol"><img src="/img/koc.webp" alt="" width="120" height="120" loading="lazy"><h3>Eğitim Koçu</h3><span class="etiket mor">Ücretsiz başla · Premium</span><ul><li>Grup kur, kodla öğrenci ekle</li><li>Program şablonu gönder</li><li>Hazır paketler (TYT, AYT, LGS, KPSS)</li><li>Öğrenci ilerleme paneli</li></ul></div>
  </div>
  <div class="ortala" style="margin-top:24px;display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><a class="btn cizgi" href="/ornek/krononet-ornek-ogrenci-raporu.pdf" target="_blank" rel="noopener">📄 Örnek öğrenci raporu</a><a class="btn cizgi" href="/ornek/krononet-ornek-koc-raporu.pdf" target="_blank" rel="noopener">📄 Örnek koç raporu</a></div>
</div></section>

<section class="blok renkli"><div class="wrap">
  <div class="ortala"><h2>Sınavına göre ayarlı</h2><p class="ust-yazi">Her sınavın süresi, soru sayısı ve yanlış katsayısı ayrı.</p></div>
  <div class="izgara i3">
    <div class="kutu"><div class="ikon">⏰</div><b>Gerçek alarm</b><span>Telefon kilitliyken bile tam ekran, sesli alarm. Ertele ya da başla.</span></div>
    <div class="kutu"><div class="ikon">⏱️</div><b>Kronometre</b><span>Denemeyi gerçek sınav süresinde çöz, süren kayda geçsin.</span></div>
    <div class="kutu"><div class="ikon">📊</div><b>Net analizi</b><span>Ders bazında net yüzdesi; sınavlar arası karşılaştırılabilir.</span></div>
    <div class="kutu"><div class="ikon">📚</div><b>Hazır programlar</b><span>Sınavına göre haftalık paket, tek dokunuşla kurulur.</span></div>
    <div class="kutu"><div class="ikon">🏷️</div><b>180+ yayınevi</b><span>Kitabını listeden seç, dersine ve test sayısına göre programın kurulsun.</span></div>
    <div class="kutu"><div class="ikon">📄</div><b>PDF rapor</b><span>Gelişimini rapor olarak velinle ya da koçunla paylaş. <a href="/ornek/krononet-ornek-ogrenci-raporu.pdf" target="_blank" rel="noopener">Örneğe bak</a></span></div>
  </div>
</div></section>

<section class="blok"><div class="wrap">
  <div class="ortala"><h2>Krono'yla tanış 🥔</h2><p class="ust-yazi">Krononet'in maskotu. Sen çalıştıkça o da değişir.</p></div>
  <div class="izgara i4">
    <div class="kutu krono"><img src="/img/normal.webp" alt="Krono" width="100" height="100" loading="lazy"><b>Merhaba!</b><span>İlk testini bekliyor</span></div>
    <div class="kutu krono"><img src="/img/odakli.webp" alt="Krono odakta" width="100" height="100" loading="lazy"><b>Odakta</b><span>25 dk Krono Odak</span></div>
    <div class="kutu krono"><img src="/img/kizarmis.webp" alt="Krono kızardı" width="100" height="100" loading="lazy"><b>Kızardı</b><span>Bugün çok çalıştın</span></div>
    <div class="kutu krono"><img src="/img/ozlemis.webp" alt="Krono özledi" width="100" height="100" loading="lazy"><b>Özledi</b><span>Birkaç gündür yoksun</span></div>
  </div>
  <div class="buyume"><b>Test çözdükçe büyür 🌱</b>
    <ol>${[['filiz', '1. test', 'Krono filizlendi'], ['yaprak', '2. test', 'Krono yapraklandı'], ['cicek', '4. test', 'Krono çiçek açtı'], ['siluet-15', '15. test', 'Sürpriz']]
      .map(([g, t, a]) => `<li${g.startsWith('siluet') ? ' class="sur"' : ''}><span><img src="/img/${g}.webp" alt="${a}" width="72" height="72" loading="lazy">${g.startsWith('siluet') ? '<i>?</i>' : ''}</span>${t}</li>`).join('')}</ol></div>
  <div class="ortala" style="margin-top:24px"><a class="btn buyuk" href="/krono-cikartma/" style="background:#25d366;box-shadow:0 14px 28px -14px rgba(37,211,102,.7)">Krono çıkartmalarını WhatsApp'a ekle 🥔</a></div>
</div></section>

<section class="blok renkli"><div class="wrap">${sssBlok(sss)}</div></section>

<div class="wrap"><div class="son"><h2>Bugünün denemesi seni bekliyor</h2><p>Kurulumu bir dakika sürer.</p><a class="btn buyuk beyaz" href="${play('ana-alt')}">▶ Google Play'den indir</a></div></div>`;
  SAYFALAR.push({ yol: '/', kampanya: 'ana', tamGenislik: true, govde,
    baslik: 'Krononet – Deneme Programı, Alarm ve Net Takibi | YKS, LGS, KPSS, TUS, DUS',
    aciklama: 'Deneme saatini kur, alarm çalsın, netini gir. YKS, LGS, KPSS, TUS ve DUS için deneme programı, net takibi, sınav takvimi ve hazır çalışma programları. Öğrenciye ve veliye ücretsiz.',
    ld: [
      { '@context': 'https://schema.org', '@type': 'MobileApplication', name: 'Krononet', operatingSystem: 'Android', applicationCategory: 'EducationalApplication', inLanguage: 'tr', url: SITE + '/', downloadUrl: PLAY, image: SITE + '/img/krononet-ikon-512.png', offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' } },
      // sameAs: Google "krononet"i "kronometre"ye düzeltiyor (2026-12-02) → markanın resmî hesapları
      { '@context': 'https://schema.org', '@type': 'Organization', name: 'Krononet', url: SITE + '/', logo: SITE + '/img/krononet-ikon-512.png', email: 'destek@krononet.com',
        sameAs: ['https://play.google.com/store/apps/details?id=com.krononet.app', 'https://www.youtube.com/@Krononet_App', 'https://www.instagram.com/krononet.app/'] },
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Krononet', alternateName: 'krononet.com', url: SITE + '/', inLanguage: 'tr' },
      sssLd(sss)] });
}

// ───────────── İletişim (öneri, sorun, reklam, iş birliği) ─────────────
// Form Web3Forms ile doğrudan gönderilir; anahtar yoksa e-posta uygulamasını dolu açar.
{
  const yol = '/iletisim/';
  const y = yolHaritasi([[null, 'İletişim']]);
  const konular = ['Öneri', 'Sorun / şikayet', 'Reklam ve iş birliği', 'Diğer'];
  SAYFALAR.push({ yol, kampanya: 'iletisim',
    baslik: 'İletişim – Öneri, Destek, Reklam ve İş Birliği | Krononet',
    aciklama: 'Krononet ekibine yazın: öneri, sorun ve şikayetler, reklam ve iş birliği için iletişim formu.',
    ld: [y.ld],
    govde: `${y.html}${baslikBlok('Bize Yaz', 'Öneri, sorun, reklam ya da iş birliği. Krono okuyor 🥔', 'normal')}
<div class="dar"><form class="kart iletisim" data-iletisim="${ISBIRLIGI_EPOSTA}" data-anahtar="${WEB3FORMS_ANAHTAR}">
  <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" style="display:none">
  <label>Adın<input name="ad" required maxlength="80" autocomplete="name"></label>
  <div class="eposta-alan"><label>E-postan<input name="eposta" type="email" required maxlength="120" autocomplete="email"></label>
  <button class="eposta-oneri" type="button" hidden></button></div>
  <label><span>Kurum / kanal <small>(isteğe bağlı)</small></span><input name="kurum" maxlength="100" autocomplete="organization"></label>
  <label>Konu<select name="konu">${konular.map((k) => `<option>${k}</option>`).join('')}</select></label>
  <label>Mesajın<textarea name="mesaj" required rows="6" maxlength="2000"></textarea></label>
  <button class="btn buyuk" type="submit">Gönder</button>
  <p class="iletisim-not" role="status" hidden></p>
  <p class="iletisim-kvkk">Bilgilerin, sana dönebilmemiz için form hizmet sağlayıcımız üzerinden bize iletilir.</p>
</form>
<p class="iletisim-adres">Doğrudan yaz: <a href="mailto:${ISBIRLIGI_EPOSTA}?subject=Krononet"><b>${ISBIRLIGI_EPOSTA}</b></a></p></div>` });
}

// ───────────── Krono çıkartmaları (WhatsApp, Sticker.ly paketi) ─────────────
// Görseller: Krononet/pazarlama/cikartma (python uret.py) → img/cikartma/. Linke basış sayaçta 'cikartma'.
const STICKERLY = 'https://sticker.ly/s/7ZT5LL';
{
  const yol = '/krono-cikartma/';
  const y = yolHaritasi([[null, 'Krono Çıkartmaları']]);
  const dosyalar = fs.readdirSync(path.join(__dirname, 'img', 'cikartma')).filter((f) => f.endsWith('.webp')).sort();
  const buton = `<a class="btn buyuk" href="${STICKERLY}" data-sayac="cikartma" rel="noopener">WhatsApp'a ekle 🥔</a>`;
  SAYFALAR.push({ yol, kampanya: 'cikartma',
    baslik: 'Krono WhatsApp Çıkartmaları – Ücretsiz Sticker Paketi | Krononet',
    aciklama: 'Krononet\'in patates maskotu Krono\'nun 21 WhatsApp çıkartması: Aferin, Yandım, Bittim, Uykum var, Bol şans! Ücretsiz, tek dokunuşla ekle.',
    ld: [y.ld],
    govde: `${y.html}${baslikBlok('Krono Çıkartmaları', '21 çıkartma · ücretsiz · WhatsApp', 'normal')}
<div class="dar"><div class="kart cikartma-ekle">${buton}<small>Telefonda aç → Sticker.ly → WhatsApp'a ekle</small></div>
<div class="cikartmalar">${dosyalar.map((f) => `<img src="/img/cikartma/${f}" alt="" width="512" height="512" loading="lazy">`).join('')}</div>
${cta('cikartma', 'Krono\'yu uygulamada da büyüt 🌱', 'Deneme çözdükçe filizlenir, ara verirsen seni özler.')}</div>` });
}

// ───────────── Krono Seçkisi / Hoca Rehberi ─────────────
// Veri: _veri/hoca-rehberi.json — Krononet reposunda `node scripts/hoca_rehberi/yayin_veri.js` üretir
// (YouTube API; en geç 30 günde bir yenilenmeli). Mühür SVG'si de oradan gelir.
{
  const HR = JSON.parse(fs.readFileSync(path.join(__dirname, '_veri', 'hoca-rehberi.json'), 'utf8'));
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const ayYil = (t) => { const d = new Date(t); return `${AYLAR[d.getMonth()]} ${d.getFullYear()}`; };
  const gunAyYil = (t) => { const d = new Date(t); return `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}`; };
  const D = HR.donem;
  const baski = `KRONO SEÇKİSİ · ${D.sezon} · ${D.ad.toLocaleUpperCase('tr')}`;
  const birikim = (n) => (n <= 1 ? 'İlk kez bu dönem' : `${'◆'.repeat(n)} ${n} dönemdir seçkide`);
  const stil = `<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&display=swap" rel="stylesheet">
<style>
.hr{background:#fbf7f0;color:#1f1633}
.hr-wrap{max-width:880px;margin:0 auto;padding:0 20px}
.hr-kapak{padding:34px 0 26px;border-bottom:1px solid #e7dfd2}
.hr-kapak .hr-wrap{display:flex;align-items:center;gap:28px}
.hr-etiket{font-size:12px;letter-spacing:clamp(1.5px,.5vw,3px);font-weight:700;color:#b8860b}
.hr h1{font-family:Fraunces,Georgia,serif;font-weight:700;font-size:clamp(34px,6vw,56px);line-height:1.05;margin:10px 0 8px;letter-spacing:-1px}
.hr-alt{font-family:Fraunces,Georgia,serif;font-size:19px;color:#6b6478}
.hr-muhur{width:220px;flex-shrink:0}.hr-muhur svg{width:100%;height:auto;display:block}
@media(max-width:640px){.hr-kapak .hr-wrap{flex-direction:column-reverse;align-items:flex-start;gap:12px}.hr-muhur{width:170px}}
.hr-sekmeler{display:flex;flex-wrap:wrap;gap:8px;padding-top:16px}
.hr-sekme{font-size:14px;font-weight:700;padding:7px 14px;border-radius:999px;border:1px solid #e7dfd2;background:#fff;color:#1f1633;text-decoration:none}
.hr-sekme.aktif{border-color:#7c3aed;color:#7c3aed}
.hr-sekmeler.kucuk .hr-sekme.aktif{background:#7c3aed;color:#fff}
.hr-sekme.pasif{color:#b5aebf;cursor:default}
.hr-sekmeler.kucuk .hr-sekme{font-size:13px;padding:5px 12px}
@media(max-width:400px){.hr-sekmeler:not(.kucuk){gap:6px}.hr-sekmeler:not(.kucuk) .hr-sekme{padding:7px 11px}}
.hr-bolum{padding:30px 0 8px}
.hr-bolum-bas{display:flex;align-items:baseline;gap:14px;border-bottom:2px solid #1f1633;padding-bottom:10px}
.hr-bolum-bas h2{font-family:Fraunces,Georgia,serif;font-size:30px;margin:0}
.hr-bolum-bas span{color:#6b6478;font-size:14px}
.hr-giris{display:flex;gap:22px;padding:26px 0;border-bottom:1px solid #e7dfd2}
.hr-no{font-family:Fraunces,Georgia,serif;font-size:40px;color:#e7dfd2;line-height:1;min-width:56px}
.hr-govde{flex:1}
.hr-ust{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.hr-tarz{font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:700;color:#db2777}
.hr-secki{font-size:12px;font-weight:700;color:#b8860b;letter-spacing:.5px;display:flex;align-items:center;gap:6px}
.hr-secki i{display:inline-block;width:20px;height:20px}.hr-secki i svg{width:100%;height:100%}
.hr h3{font-family:Fraunces,Georgia,serif;font-size:28px;line-height:1.15;margin:6px 0 4px}
.hr-liste{color:#6b6478;font-style:italic;margin:0}
.hr-not{margin:10px 0 0;font-family:Fraunces,Georgia,serif;font-style:italic;font-size:17px}
.hr-bilgi{list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;margin:12px 0 16px;padding:0;font-size:14px;color:#6b6478}
.hr-bilgi b{color:#1f1633}
.hr-dugmeler{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.hr-ac{display:inline-block;background:#1f1633;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:10px 16px;border-radius:10px}
.hr-ac:hover{background:#7c3aed}
.hr-ikincil{display:inline-block;background:#fff;color:#7c3aed;border:1px solid #7c3aed;font-weight:700;font-size:14px;padding:9px 15px;border-radius:10px;text-decoration:none}
.hr-ikincil:hover{background:#f5f0ff}
.hr-kalp{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;background:none;border:0;border-radius:50%;cursor:pointer;-webkit-tap-highlight-color:transparent}
.hr-kalp:hover{background:#fdeaf3}
.hr-kalp:focus-visible{outline:2px solid #7c3aed}
.hr-kalp svg{width:27px;height:27px;fill:none;stroke:#1f1633;stroke-width:1.9;stroke-linejoin:round;transition:fill .15s,stroke .15s}
.hr-kalp.verildi svg{fill:#ec4899;stroke:#ec4899}
.hr-kalp.pat svg{animation:hrpat .38s ease-out}
@keyframes hrpat{0%{transform:scale(.6)}55%{transform:scale(1.3)}100%{transform:scale(1)}}
@media(prefers-reduced-motion:reduce){.hr-kalp.pat svg{animation:none}}
@media(max-width:640px){.hr-no{display:none}.hr h3{font-size:24px}}
.hr-tarama{font-size:13px;color:#6b6478;padding:14px 0 0}
.hr-izgara{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin-top:14px}
.hr-ders{background:#fff;border:1px solid #e7dfd2;border-radius:14px;padding:14px 16px;text-decoration:none;color:#1f1633;font-weight:700}
.hr-ders small{display:block;color:#b8860b;font-weight:700;font-size:12px;margin-top:4px}
a.hr-ders:hover{border-color:#7c3aed}
.hr-ders.pasif{color:#b5aebf}.hr-ders.pasif small{color:#cfc8d8}
.hr-kat{border-bottom:1px solid #e7dfd2;scroll-margin-top:96px}
.hr-kat-bas{list-style:none;display:flex;align-items:center;gap:14px;padding:20px 0}
summary.hr-kat-bas{cursor:pointer}
.hr-kat-bas::-webkit-details-marker{display:none}
.hr-kat h2{font-family:Fraunces,Georgia,serif;font-size:30px;margin:0}
.hr-kat-bas span{color:#8a6508;font-weight:700;font-size:14px}
.hr-kat-bas i{margin:0 6px 0 auto;width:11px;height:11px;border:solid #7c3aed;border-width:0 2.5px 2.5px 0;transform:rotate(45deg);transition:transform .2s}
.hr-kat[open] .hr-kat-bas i{transform:rotate(-135deg)}
.hr-kat[open] h2{color:#7c3aed}
.hr-kat.bos h2,.hr-kat.bos .hr-kat-bas span{color:#b5aebf}
.hr-kat .hr-izgara{margin:0 0 22px}
@media(max-width:640px){.hr-izgara{grid-template-columns:1fr 1fr}}
.hr-dipnot{font-size:13px;color:#6b6478;padding:18px 0 30px;border-top:1px solid #e7dfd2;margin-top:26px}
.hr-dipnot a{color:#6b6478}
.uyg .nav .btn,.uyg .hr-ikincil,.uyg .cta,.uyg a[href*="play.google.com"]{display:none}
</style>
<script>(function(){if(!/[?&]k=uyg(&|$)/.test(location.search))return;document.documentElement.classList.add('uyg');
document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('a[href^="/hoca-rehberi/"]').forEach(function(a){a.search='?k=uyg';});});})();</script>`;
  const kalpJs = `<script>(function(){var s=location.pathname.toLowerCase().replace(/index\.html$/,'').slice(0,80)||'/';
function dolu(b,v){b.classList.toggle('verildi',v);b.classList.toggle('pat',false);b.setAttribute('aria-pressed',v?'true':'false');}
document.querySelectorAll('.hr-kalp').forEach(function(b){var a='krono_kalp:'+s+(b.getAttribute('data-sayac-yer')||'');
try{if(localStorage.getItem(a))dolu(b,true);}catch(e){}
b.addEventListener('click',function(){setTimeout(function(){var v=!b.classList.contains('verildi');dolu(b,v);if(v)b.classList.add('pat');},0);});});})();</script>`;
  const dipnot = `<div class="hr-dipnot">Krono Seçkisi Krononet'in kendi değerlendirmesidir; YouTube tarafından yapılmamıştır. Videolar YouTube'da izlenir.
<br><a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube Hizmet Şartları</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google Gizlilik Politikası</a> · <a href="/privacy.html">Gizlilik</a> · <a href="/kullanim-sartlari.html">Kullanım Şartları</a>
<br>Hoca mısınız? Seçkiyle ilgili her şey için: destek@krononet.com</div>`;
  const kapak = (h1, alt) => `<section class="hr-kapak"><div class="hr-wrap"><div style="flex:1">
<div class="hr-etiket">${baski}</div><h1>${h1}</h1><div class="hr-alt">${alt}</div>__SEKMELER__</div>
<div class="hr-muhur">${HR.muhur.buyuk}</div></div></section>`;
  const SSS = [
    ['Krono Seçkisi nasıl hazırlanıyor?', 'Her ders için güncellik, müfredatı ne kadar kapsadığı ve serinin bütünlüğü gibi Krono ölçütlerine bakılır; her derste en fazla üç hoca seçilir. Seçki her dönem (Eylül–Ocak, Şubat–Haziran) yenilenir, bağlantılar her ay kontrol edilir.'],
    ['Seçkide olmayan hoca kötü mü demek?', 'Hayır. Seçki kısa tutulduğu için birçok iyi hoca listede yer almaz. Seçkide olmamak hiçbir hocanın kötü olduğu anlamına gelmez.'],
    ['Videolar ücretli mi?', 'Hayır. Seçkideki bütün listeler YouTube\'da ücretsizdir; bağlantı doğrudan hocanın oynatma listesine gider.'],
  ];
  const hazirDersler = HR.sinavlar.flatMap((s) => s.dersler.filter((d) => d.hazir).map((d) => ({ ...d, sinav: s })));
  // Panel (scripts/admin/dashboard.html) sayaçtaki küçük harf kanal kimliğini hoca adına çevirmek için okur.
  // Yalnız sayfalarda zaten görünen bilgi: hoca adı + ders.
  const hocaHaritasi = {};
  for (const d of hazirDersler) for (const h of d.hocalar) {
    const k = `/hoca-rehberi/${d.slug}/${h.kanalId.toLowerCase()}`;
    hocaHaritasi[k] = { ad: h.ad, ders: `${d.sinav.ad} ${d.ad}`, liste: `https://www.youtube.com/playlist?list=${h.listeId}` };
  }
  fs.mkdirSync(path.join(__dirname, 'hoca-rehberi'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'hoca-rehberi', 'hocalar.json'), JSON.stringify(hocaHaritasi));

  // Giriş sayfası
  const girisGovde = `${stil}<div class="hr">${kapak('Hoca Rehberi', 'Çok gezme. Seçkideki hocaya git.').replace('__SEKMELER__', '')}
<div class="hr-wrap">${HR.sinavlar.map((s) => `${s.dersler.some((d) => d.hazir) ? '' : `<div class="hr-kat bos" id="${s.kod}"><div class="hr-kat-bas"><h2>${s.ad}</h2><span>Yakında</span></div></div>`}${!s.dersler.some((d) => d.hazir) ? '' : `<details class="hr-kat" id="${s.kod}" name="sinav"><summary class="hr-kat-bas"><h2>${s.ad}</h2><span>${s.dersler.filter((d) => d.hazir).length} ders</span><i></i></summary>
<div class="hr-izgara">${s.dersler.map((d) => d.hazir
    ? `<a class="hr-ders" href="/hoca-rehberi/${d.slug}/">${d.ad}<small>◆ ${d.hocalar.length} hoca</small></a>`
    : `<span class="hr-ders pasif">${d.ad}<small>Yakında</small></span>`).join('')}</div></details>`}`).join('')}
${dipnot}</div></div><script>(function(){function ac(){var e=document.getElementById(location.hash.slice(1));if(e&&e.tagName==='DETAILS'){e.open=true;e.scrollIntoView();}}ac();addEventListener('hashchange',ac);})();</script>`;
  SAYFALAR.push({ yol: '/hoca-rehberi/', baslik: `Hoca Rehberi: YKS, LGS, KPSS, TUS YouTube Hocaları | Krono Seçkisi ${D.sezon}`,
    aciklama: `Krono Seçkisi ${D.sezon}: TYT, AYT, LGS, KPSS ve TUS için her derste güncel ve eksiksiz en fazla 3 YouTube hocası. Çok gezme, seçkideki hocaya git.`,
    kampanya: 'hoca-rehberi', tamGenislik: true, govde: girisGovde });

  // Ders sayfaları
  for (const d of hazirDersler) {
    const s = d.sinav;
    const sinavSekme = HR.sinavlar.map((x) => !x.dersler.some((y) => y.hazir) ? `<span class="hr-sekme pasif" title="Yakında">${x.ad}</span>` : `<a class="hr-sekme${x.kod === s.kod ? ' aktif' : ''}" href="/hoca-rehberi/#${x.kod}">${x.ad}</a>`).join('');
    const dersSekme = s.dersler.map((x) => x.kod === d.kod ? `<span class="hr-sekme aktif">${x.ad}</span>`
      : x.hazir ? `<a class="hr-sekme" href="/hoca-rehberi/${x.slug}/">${x.ad}</a>` : `<span class="hr-sekme pasif" title="Yakında">${x.ad}</span>`).join('');
    const sekmeler = `<div class="hr-sekmeler">${sinavSekme}</div><div class="hr-sekmeler kucuk">${dersSekme}</div>`;
    const kartlar = d.hocalar.map((h, i) => `
<article class="hr-giris"><div class="hr-no">${String(i + 1).padStart(2, '0')}</div><div class="hr-govde">
  <div class="hr-ust"><span class="hr-tarz">${kacis(h.tarzAd)}</span><span class="hr-secki"><i>${HR.muhur.kucuk}</i>Seçkide · ${birikim(h.donemSayisi)}</span></div>
  <h3>${kacis(h.ad)}</h3>
  <p class="hr-liste">“${kacis(h.liste)}”</p>
  <p class="hr-not">“${kacis(h.not)}”</p>
  <ul class="hr-bilgi"><li><b>${h.video}</b> video</li>${h.konu ? `<li><b>${h.konu}</b> ünite</li>` : ''}<li>Güncel: <b>${ayYil(h.sonVideo)}</b></li>${h.tempo ? `<li>⏱ <b>${h.tempo}</b></li>` : ''}</ul>
  <div class="hr-dugmeler"><a class="hr-ac" data-sayac="youtube" data-sayac-yer="${h.kanalId.toLowerCase()}" href="https://www.youtube.com/playlist?list=${h.listeId}" target="_blank" rel="noopener">YouTube'da izle ↗</a>
  <a class="hr-ikincil" href="${play('hoca-rehberi-kart')}">Krononet'te programını kur →</a>
  <button class="hr-kalp" type="button" data-sayac="kalp" data-sayac-yer="${h.kanalId.toLowerCase()}" aria-label="Beğen: ${kacis(h.ad)}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 4.3 12.9a4.9 4.9 0 0 1 0-7 5 5 0 0 1 7 0l.7.7.7-.7a5 5 0 0 1 7 0 4.9 4.9 0 0 1 0 7Z"/></svg></button></div>
</div></article>`).join('');
    const govde = `${stil}<div class="hr">${kapak(`${s.ad} ${d.ad} Hocaları`, `${d.hocalar.length} hoca, çok gezme.`).replace('__SEKMELER__', sekmeler)}
<div class="hr-wrap"><section class="hr-bolum"><div class="hr-bolum-bas"><h2>${s.ad} ${d.ad}</h2><span>${d.hocalar.length} hoca seçkide</span></div>${kartlar}
<p class="hr-tarama">${D.ad} (${D.aralik}) · Bağlantılar her ay kontrol edilir · Son kontrol: ${gunAyYil(d.tarih)}</p></section>
${cta('hoca-rehberi', 'Hocanı seçtin, şimdi denemeni kur 🥔', 'Deneme saatini kur, alarm gelsin, netini gir. Krononet gelişimini takip etsin.')}
${sssBlok(SSS)}${dipnot}</div></div>${kalpJs}`;
    SAYFALAR.push({ yol: `/hoca-rehberi/${d.slug}/`, baslik: `${s.ad} ${d.ad} Hangi Hoca? YouTube Hocaları | Krono Seçkisi ${D.sezon}`,
      aciklama: `${s.ad} ${d.ad} için Krono Seçkisi: güncel ve eksiksiz ${d.hocalar.length} YouTube hocası (${d.hocalar.map((h) => h.ad).join(', ')}). Doğrudan oynatma listesine git.`,
      kampanya: 'hoca-rehberi', tamGenislik: true, govde, ld: [sssLd(SSS)] });
  }
}

// ───────────── Yasal sayfalar (metin _yasal/ içinde, aynen kullanılır) ─────────────
for (const [dosya, baslik, aciklama] of [
  ['privacy.html', 'Gizlilik Politikası | Krononet', 'Krononet uygulamasının gizlilik politikası: toplanan veriler, kullanım amaçları, paylaşım, saklama ve haklarınız.'],
  ['hesap-silme.html', 'Hesap ve Veri Silme | Krononet', 'Krononet hesabınızı ve verilerinizi nasıl silersiniz: uygulama içinden veya e-posta talebiyle.'],
  ['kullanim-sartlari.html', 'Kullanım Şartları | Krononet', 'Krononet uygulaması, krononet.com ve Krono Seçkisi (Hoca Rehberi) kullanım şartları.'],
]) {
  const metin = fs.readFileSync(path.join(__dirname, '_yasal', dosya), 'utf8');
  SAYFALAR.push({ yol: '/' + dosya, dosya, baslik, aciklama, kampanya: 'yasal',
    govde: `<div class="yol"><a href="/">Ana sayfa</a> › ${baslik.split(' | ')[0]}</div><article class="yasal">${metin}</article>` });
}

// ───────────── Yaz ─────────────
for (const s of SAYFALAR) {
  const hedef = s.dosya ? path.join(__dirname, s.dosya) : path.join(__dirname, s.yol, 'index.html');
  fs.mkdirSync(path.dirname(hedef), { recursive: true });
  fs.writeFileSync(hedef, sablon(s));
  console.log('yazıldı', s.yol);
}
const urller = SAYFALAR.map((s) => s.yol);
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urller.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${bugun}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(__dirname, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('sitemap.xml + robots.txt');
