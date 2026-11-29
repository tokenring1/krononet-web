// krononet.com sayfa sayacı → Supabase krononet.site_sayac_artir (scripts/site_sayac.sql, Krononet reposu).
// Kişi/IP/çerez tutulmaz: yalnız (gün, sayfa, olay) başına sayı. Hata olursa sessiz kalır.
(function () {
  if (location.hostname !== 'krononet.com') return;                 // yerel deneme sayılmaz
  if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent)) return;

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

  say('goruntu');

  // Play linki (sol/orta tık), çıkartma linkleri (data-sayac="cikartma"),
  // Krono Seçkisi: "YouTube'da izle" (data-sayac="youtube") ve "eskimiş mi?" (data-sayac="eski").
  // data-sayac-yer verilirse sayfa yolunun sonuna eklenir → hoca başına sayım
  // (ör. /hoca-rehberi/lgs-matematik/<kanal kimliği>). SQL: scripts/site_sayac_hoca_rehberi.sql
  // kalp: aynı tarayıcıdan bir hocaya bir kez sayılır (localStorage işareti; kişi bilgisi yok).
  var OLAYLAR = { cikartma: 1, youtube: 1, eski: 1, kalp: 1 };
  function tik(e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-sayac], a') : null;
    if (!el) return;
    var olay = el.getAttribute('data-sayac');
    if (olay && OLAYLAR[olay]) {
      var yer = (el.getAttribute('data-sayac-yer') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
      if (olay === 'kalp') {
        var anahtar = 'krono_kalp:' + sayfa + yer;
        try { if (localStorage.getItem(anahtar)) return; localStorage.setItem(anahtar, '1'); } catch (x) {}
      }
      return say(olay, yer ? sayfa.replace(/\/$/, '') + '/' + yer : null);
    }
    if (el.href && /play\.google\.com/.test(el.href)) say('play');
  }
  document.addEventListener('click', tik, true);
  document.addEventListener('auxclick', tik, true);
})();
