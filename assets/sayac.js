// krononet.com sayfa sayacı → Supabase krononet.site_sayac_artir (scripts/site_sayac.sql, Krononet reposu).
// Kişi/IP/çerez tutulmaz: yalnız (gün, sayfa, olay) başına sayı. Hata olursa sessiz kalır.
(function () {
  if (location.hostname !== 'krononet.com') return;                 // yerel deneme sayılmaz
  if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent)) return;

  var URL = 'https://qppaqpxviekfxmddunix.supabase.co/rest/v1/rpc/site_sayac_artir';
  var KEY = 'sb_publishable_qHpGv2LyXSy9p_z4EIqgug_QpCHko9N';   // herkese açık anon anahtar (uygulamada da var)

  var sayfa = location.pathname.toLowerCase().replace(/index\.html$/, '').slice(0, 80) || '/';

  function say(olay) {
    try {
      fetch(URL, {
        method: 'POST',
        keepalive: true,   // Play'e geçerken sayfa kapansa da istek gider
        headers: {
          'Content-Type': 'application/json',
          'Content-Profile': 'krononet',
          apikey: KEY
        },
        body: JSON.stringify({ p_sayfa: sayfa, p_olay: olay })
      }).catch(function () {});
    } catch (e) {}
  }

  say('goruntu');

  // Play linki (sol/orta tık) ve çıkartma linkleri (data-sayac="cikartma")
  function tik(e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    if (a.getAttribute('data-sayac') === 'cikartma') return say('cikartma');
    if (/play\.google\.com/.test(a.href)) say('play');
  }
  document.addEventListener('click', tik, true);
  document.addEventListener('auxclick', tik, true);
})();
