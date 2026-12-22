// krononet.com sayfa sayacı → Supabase krononet.site_sayac_artir (scripts/site_sayac.sql, Krononet reposu).
// Kişi/IP/çerez tutulmaz: yalnız (gün, sayfa, olay) başına sayı. Hata olursa sessiz kalır.
(function () {
  if (location.hostname !== 'krononet.com') return;                 // yerel deneme sayılmaz
  // Search Console "Canlı URL'yi test et" / dizin isteği: Google-InspectionTool (UA'da "bot" geçmiyor).
  if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview|inspectiontool|google-|googleother/i.test(navigator.userAgent)) return;
  // Kendi ziyaretlerin: bir kez https://krononet.com/?ben=1 aç → o tarayıcı bir daha sayılmaz (?ben=0 geri alır).
  try {
    if (/[?&]ben=1(&|$)/.test(location.search)) localStorage.setItem('krono_ben', '1');
    if (/[?&]ben=0(&|$)/.test(location.search)) localStorage.removeItem('krono_ben');
    if (localStorage.getItem('krono_ben') === '1') return;
  } catch (e) {}

  var URL = 'https://qppaqpxviekfxmddunix.supabase.co/rest/v1/rpc/site_sayac_artir';
  var KEY = 'sb_publishable_qHpGv2LyXSy9p_z4EIqgug_QpCHko9N';   // herkese açık anon anahtar (uygulamada da var)

  var sayfa = location.pathname.toLowerCase().replace(/index\.html$/, '').slice(0, 80) || '/';

  function say(olay, ozelSayfa) {
    try {
      fetch(URL, {
        method: 'POST',
        keepalive: true,   // Play'e geçerken sayfa kapansa da istek gider
        headers: {
          'Content-Type': 'application/json',
          'Content-Profile': 'krononet',
          apikey: KEY
        },
        body: JSON.stringify({ p_sayfa: ozelSayfa || sayfa, p_olay: olay })
      }).catch(function () {});
    } catch (e) {}
  }

  // Uygulamadan gelen (?k=uyg): görüntüleme /uygulama/... satırında, YouTube tıkı ayrıca /uygulama/youtube'da sayılır.
  // hesap.js (net hesaplama) da sayar: 'hesap' (net girildi), 'gelisim' (Son denemelerin şeridi göründü)
  window.kronoSay = function (olay) { if (olay === 'hesap' || olay === 'gelisim') say(olay); };
  (window.kronoBekleyen || []).forEach(window.kronoSay);   // hesap.js bu dosyadan önce yüklenir
  window.kronoBekleyen = null;

  var uyg = /[?&]k=uyg(&|$)/.test(location.search);
  say('goruntu', uyg ? ('/uygulama' + sayfa).slice(0, 80) : null);

  // Play linki (sol/orta tık), çıkartma linkleri (data-sayac="cikartma"),
  // Krono Seçkisi: "YouTube'da izle" (data-sayac="youtube") ve "eskimiş mi?" (data-sayac="eski").
  // data-sayac-yer verilirse sayfa yolunun sonuna eklenir → hoca başına sayım
  // (ör. /hoca-rehberi/lgs-matematik/<kanal kimliği>). SQL: scripts/site_sayac_hoca_rehberi.sql
  // kalp: dolu/boş durumu tarayıcıda (localStorage; kişi bilgisi yok). Geri alınca 'kalp_geri' sayılır,
  // panel net sayıyı gösterir (scripts/site_sayac_kalp_geri.sql).
  var OLAYLAR = { cikartma: 1, youtube: 1, eski: 1, kalp: 1 };
  function tik(e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-sayac], a') : null;
    if (!el) return;
    var olay = el.getAttribute('data-sayac');
    if (olay && OLAYLAR[olay]) {
      var yer = (el.getAttribute('data-sayac-yer') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
      if (olay === 'kalp') {
        var anahtar = 'krono_kalp:' + sayfa + yer;
        // Dolu kalbe basış = geri alma. Durum düğmede (aria-pressed); sayfa betiği onu bu olaydan sonra çevirir.
        var geri = el.getAttribute('aria-pressed') === 'true';
        if (geri) olay = 'kalp_geri';
        try { if (geri) localStorage.removeItem(anahtar); else localStorage.setItem(anahtar, '1'); } catch (x) {}
      }
      if (uyg && olay === 'youtube') say('goruntu', '/uygulama/youtube');
      return say(olay, yer ? sayfa.replace(/\/$/, '') + '/' + yer : null);
    }
    if (el.href && /play\.google\.com/.test(el.href)) {
      say('play');
      if (el.closest('.gelisim')) say('gelisim_play');   // "Son denemelerin" şeridindeki düğme
    }
  }
  document.addEventListener('click', tik, true);
  document.addEventListener('auxclick', tik, true);
})();
