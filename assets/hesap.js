// Krononet net hesaplama — tek motor, sınav ayarları SINAVLAR'da.
// Soru dağılımları resmî ÖSYM/MEB kitapçık düzenidir.
(function () {
  var SINAVLAR = {
    tyt: { ad: 'TYT', carpan: 0.25, gruplar: [
      { ad: 'Türkçe', kod: 'TUR', dersler: [['Türkçe', 40]] },
      { ad: 'Sosyal Bilimler', kod: 'SOS', dersler: [['Tarih', 5], ['Coğrafya', 5], ['Felsefe', 5], ['Din Kültürü', 5]] },
      { ad: 'Temel Matematik', kod: 'MAT', dersler: [['Matematik', 40]] },
      { ad: 'Fen Bilimleri', kod: 'FEN', dersler: [['Fizik', 7], ['Kimya', 7], ['Biyoloji', 6]] }
    ] },
    ayt: { ad: 'AYT', carpan: 0.25, gruplar: [
      { ad: 'Matematik', kod: 'mat', dersler: [['Matematik', 40]] },
      { ad: 'Fen Bilimleri', kod: 'fen', dersler: [['Fizik', 14], ['Kimya', 13], ['Biyoloji', 13]] },
      { ad: 'Türk Dili ve Edebiyatı – Sosyal 1', kod: 'tde', dersler: [['Edebiyat', 24], ['Tarih-1', 10], ['Coğrafya-1', 6]] },
      { ad: 'Sosyal Bilimler 2', kod: 'sos2', dersler: [['Tarih-2', 11], ['Coğrafya-2', 11], ['Felsefe Grubu', 12], ['Din Kültürü', 6]] }
    ], alanlar: [['Sayısal', ['mat', 'fen']], ['Eşit Ağırlık', ['mat', 'tde']], ['Sözel', ['tde', 'sos2']]] },
    ydt: { ad: 'YDT', carpan: 0.25, gruplar: [
      { ad: 'Yabancı Dil', dersler: [['Yabancı Dil', 80]] }
    ] },
    lgs: { ad: 'LGS', carpan: 1 / 3, gruplar: [
      { ad: 'Sözel Bölüm', dersler: [['Türkçe', 20, 'TUR'], ['T.C. İnkılap Tarihi', 10, 'TCI'], ['Din Kültürü', 10, 'DIN'], ['Yabancı Dil', 10, 'ING']] },
      { ad: 'Sayısal Bölüm', dersler: [['Matematik', 20, 'MAT'], ['Fen Bilimleri', 20, 'FEN']] }
    ] },
    kpss: { ad: 'KPSS', carpan: 0.25, gruplar: [
      { ad: 'Genel Yetenek', kod: 'GNY', dersler: [['Türkçe', 30], ['Matematik', 30]] },
      { ad: 'Genel Kültür', kod: 'GNK', dersler: [['Tarih', 27], ['Coğrafya', 18], ['Vatandaşlık', 9], ['Güncel Bilgiler', 6]] }
    ] },
    // ÖSYM 2026-TUS kılavuzu md. 1.3: iki test, 100'er soru, 135'er dakika; yanlışın dörtte biri düşülür.
    tus: { ad: 'TUS', carpan: 0.25, gruplar: [
      { ad: 'TUS', dersler: [['Temel Tıp Bilimleri', 100], ['Klinik Tıp Bilimleri', 100]] }
    ] },
    // ÖSYM 2026-DUS kılavuzu: tek oturum 10.15, 150 dk; Temel Bilimler 40 + Klinik Bilimler 80; yanlışın dörtte biri düşülür.
    dus: { ad: 'DUS', carpan: 0.25, gruplar: [
      { ad: 'DUS', dersler: [['Temel Bilimler', 40], ['Klinik Bilimler', 80]] }
    ] }
  };

  // ── Yaklaşık puan (Krononet uygulamasıyla aynı formül: src/tahminiPuan.ts; her Temmuz ikisi birlikte güncellenir)
  // YKS: ÖSYM 2026 Sayısal Bilgiler + Kılavuz ağırlıkları (son sınıf ort./ss → standart puan → 100–500).
  // LGS: tam netler 500. KPSS P3 ≈ 49,6 + 0,42 × toplam net.
  var AYT_TUR = [
    ['Sayısal', 'SAY', 113.19, [1.423, 1.579, 1.495, 1.162], { mat: 2.986, fen: 2.470 }],
    ['Eşit Ağırlık', 'EA', 109.68, [1.393, 1.546, 1.463, 1.138], { mat: 2.923, tde: 2.786 }],
    ['Sözel', 'SÖZ', 87.37, [1.441, 1.598, 1.513, 1.176], { tde: 2.880, sos2: 3.175 }]
  ];
  function sinirla(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function n0(m, k) { return m[k] || 0; }
  function tytPuani(t) {
    if (n0(t, 'TUR') < 0.5 && n0(t, 'MAT') < 0.5) return null;
    return sinirla(113.9 + n0(t, 'TUR') * 3.204 + n0(t, 'SOS') * 3.555 + n0(t, 'MAT') * 3.364 + n0(t, 'FEN') * 2.616, 100, 500);
  }
  function aytPuani(tur, a, t) {
    var k = Object.keys(tur[4]);
    if (k.every(function (x) { return n0(a, x) < 0.5; })) return null;
    var p = tur[2] + n0(t, 'TUR') * tur[3][0] + n0(t, 'SOS') * tur[3][1] + n0(t, 'MAT') * tur[3][2] + n0(t, 'FEN') * tur[3][3];
    k.forEach(function (x) { p += n0(a, x) * tur[4][x]; });
    return sinirla(p, 100, 500);
  }
  function lgsPuani(n) {
    return sinirla(194.752082 + n0(n, 'TUR') * 4.348 + n0(n, 'TCI') * 1.666 + n0(n, 'DIN') * 1.899 + n0(n, 'ING') * 1.5075 +
      n0(n, 'MAT') * 4.2538 + n0(n, 'FEN') * 4.123, 0, 500);
  }
  function kpssPuani(n) { return sinirla(49.6 + 0.42 * (n0(n, 'GNY') + n0(n, 'GNK')), 0, 100); }
  // Kayıtlı (tarayıcıdaki) netlerden kod → net; AYT puanı TYT sekmesindeki netleri kullanır
  function kayittanNetler(kod) {
    var s = SINAVLAR[kod], kayit = oku('krn_net_' + kod) || {}, m = {}, varMi = false;
    s.gruplar.forEach(function (g, gi) {
      g.dersler.forEach(function (d, di) {
        var k = kayit[gi + '_' + di];
        if (!k) return;
        varMi = true;
        var net = Math.max(0, parseInt(k.d, 10) || 0) - Math.max(0, parseInt(k.y, 10) || 0) * s.carpan;
        if (g.kod) m[g.kod] = (m[g.kod] || 0) + net;
      });
    });
    return varMi ? m : null;
  }
  function puanYaz(p) { return '~' + Math.round(p); }

  function yuvarla(x) { return Math.round(x * 100) / 100; }
  function goster(x) { return yuvarla(x).toLocaleString('tr-TR', { maximumFractionDigits: 2 }); }

  // ── Sayaç (assets/sayac.js; o dosya bundan sonra yüklenir → bekleyenler kuyrukta) + "gelişimin" şeridi
  // Denemeler yalnız bu tarayıcıda (krn_gecmis_<kod>, gün başına 1, en fazla 6); sunucuya net gitmez.
  var PLAY = 'https://play.google.com/store/apps/details?id=com.krononet.app';
  var sayilan = {};
  function olaySay(ad) {
    if (sayilan[ad]) return;            // sayfa açılışı başına en fazla 1
    sayilan[ad] = true;
    if (window.kronoSay) return window.kronoSay(ad);
    if (window.kronoBekleyen !== null) (window.kronoBekleyen = window.kronoBekleyen || []).push(ad);
  }
  function bugunGun() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function gecmisYaz(kod, net) {           // net = null → bugünkü kaydı sil (Temizle)
    var liste = (oku('krn_gecmis_' + kod) || []).filter(function (x) { return x && x.g !== bugunGun(); });
    if (net != null) liste.push({ g: bugunGun(), n: yuvarla(net) });
    sakla('krn_gecmis_' + kod, liste.slice(-6));
  }
  function gelisimCiz(kutu, kod) {
    var liste = oku('krn_gecmis_' + kod) || [];
    if (liste.length < 2) { kutu.hidden = true; return; }
    var son = liste.slice(-3), ilk = son[0].n, sonN = son[son.length - 1].n;
    var link = PLAY + '&referrer=' + encodeURIComponent('utm_source=krononet.com&utm_medium=web&utm_campaign=gelisim-' + kod);
    kutu.innerHTML = '<b>Son denemelerin: ' + son.map(function (x) { return goster(x.n); }).join(' → ') + ' ' + (sonN > ilk ? '📈' : '💪') + '</b>' +
      '<span>Her denemede Krono tutsun, saati gelince alarmını da çalsın 🥔</span>' +
      '<a class="btn" href="' + link + '">▶ Google Play\'den ücretsiz indir</a>';
    kutu.hidden = false;
    olaySay('gelisim');
  }

  function sakla(anahtar, deger) { try { localStorage.setItem(anahtar, JSON.stringify(deger)); } catch (e) {} }
  function oku(anahtar) { try { return JSON.parse(localStorage.getItem(anahtar) || 'null'); } catch (e) { return null; } }

  function kur(kok) {
    var kodlar = (kok.getAttribute('data-sinavlar') || '').split(',');
    var sekmeler = document.createElement('div');
    sekmeler.className = 'sekmeler';
    sekmeler.setAttribute('role', 'tablist');
    var alan = document.createElement('div');
    if (kodlar.length > 1) kok.appendChild(sekmeler);
    kok.appendChild(alan);

    kodlar.forEach(function (kod, i) {
      if (kodlar.length < 2) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.textContent = SINAVLAR[kod].ad;
      b.onclick = function () { sec(kod); };
      b.dataset.kod = kod;
      sekmeler.appendChild(b);
    });

    function sec(kod) {
      Array.prototype.forEach.call(sekmeler.children, function (b) {
        b.setAttribute('aria-selected', b.dataset.kod === kod ? 'true' : 'false');
      });
      ciz(alan, kod);
      sakla('krn_sekme_' + kodlar.join(), kod);
    }
    var son = oku('krn_sekme_' + kodlar.join());
    sec(kodlar.indexOf(son) >= 0 ? son : kodlar[0]);
  }

  function ciz(alan, kod) {
    var s = SINAVLAR[kod];
    var kayit = oku('krn_net_' + kod) || {};
    var html = '<div class="kart"><table class="tablo"><thead><tr><th>Ders</th><th>Doğru</th><th>Yanlış</th><th>Net</th></tr></thead><tbody>';
    var satirlar = [];
    s.gruplar.forEach(function (g, gi) {
      if (s.gruplar.length > 1) html += '<tr class="grup"><td colspan="4">' + g.ad + '</td></tr>';
      g.dersler.forEach(function (d, di) {
        var id = gi + '_' + di;
        satirlar.push({ id: id, soru: d[1], grup: gi, kod: d[2] });
        var k = kayit[id] || {};
        html += '<tr data-id="' + id + '"><td>' + d[0] + '<small>' + d[1] + ' soru</small></td>' +
          '<td><input inputmode="numeric" type="number" min="0" max="' + d[1] + '" data-t="d" value="' + (k.d != null ? k.d : '') + '" aria-label="' + d[0] + ' doğru"></td>' +
          '<td><input inputmode="numeric" type="number" min="0" max="' + d[1] + '" data-t="y" value="' + (k.y != null ? k.y : '') + '" aria-label="' + d[0] + ' yanlış"></td>' +
          '<td class="net">–</td></tr>';
      });
    });
    html += '</tbody></table>' +
      '<div class="sonuc"><div><b data-s="d">0</b><span>Doğru</span></div><div><b data-s="y">0</b><span>Yanlış</span></div><div><b data-s="n">0</b><span>' + s.ad + ' Net</span></div></div>' +
      (s.alanlar ? '<div class="ekstra" data-s="alan" style="grid-template-columns:repeat(3,1fr)"></div>' : '') +
      '<div class="puan" data-s="puan" hidden></div>' +
      '<div class="uyari" aria-live="polite"></div>' +
      '<button type="button" class="temizle">Temizle</button></div>' +
      '<div class="gelisim" hidden></div>';
    alan.innerHTML = html;

    var gelisimKutu = null;
    function hesapla(kullanici) {
      var td = 0, ty = 0, tn = 0, hatali = false, kayitYeni = {}, grupNet = {}, girildi = false;
      satirlar.forEach(function (r) {
        var tr = alan.querySelector('tr[data-id="' + r.id + '"]');
        var iD = tr.querySelector('[data-t="d"]'), iY = tr.querySelector('[data-t="y"]');
        var d = Math.max(0, parseInt(iD.value, 10) || 0), y = Math.max(0, parseInt(iY.value, 10) || 0);
        var asim = d + y > r.soru;
        iD.classList.toggle('hata', asim); iY.classList.toggle('hata', asim);
        var net = d - y * s.carpan;
        tr.querySelector('.net').textContent = (iD.value === '' && iY.value === '') ? '–' : goster(net);
        if (asim) hatali = true;
        if (iD.value !== '' || iY.value !== '') { kayitYeni[r.id] = { d: iD.value, y: iY.value }; girildi = true; }
        td += d; ty += y; tn += net;
        var gk = s.gruplar[r.grup].kod;
        if (gk) grupNet[gk] = (grupNet[gk] || 0) + net;
        if (r.kod) grupNet[r.kod] = (grupNet[r.kod] || 0) + net;
      });
      alan.querySelector('[data-s="d"]').textContent = td;
      alan.querySelector('[data-s="y"]').textContent = ty;
      alan.querySelector('[data-s="n"]').textContent = goster(tn);
      // Yaklaşık puan: TYT/LGS/KPSS tek satır; AYT'de alan kutularının altında (TYT sekmesinin netleriyle)
      var puanKutu = alan.querySelector('[data-s="puan"]'), puanHtml = '';
      var tytNet = kod === 'ayt' ? kayittanNetler('tyt') : null;
      var tytVar = tytNet && tytPuani(tytNet) != null;
      if (s.alanlar) {
        alan.querySelector('[data-s="alan"]').innerHTML = s.alanlar.map(function (a, i) {
          var n = a[1].reduce(function (t, k) { return t + (grupNet[k] || 0); }, 0);
          var p = tytVar ? aytPuani(AYT_TUR[i], grupNet, tytNet) : null;
          return '<div><b>' + goster(n) + '</b><span>' + a[0] + '</span>' + (p != null ? '<em>' + AYT_TUR[i][1] + ' ' + puanYaz(p) + '</em>' : '') + '</div>';
        }).join('');
        if (girildi && !tytVar) puanHtml = '<span>TYT sekmesine de netlerini gir, AYT puanların çıksın</span>';
        else if (girildi) puanHtml = '<span>Puanlar TYT netlerinle birlikte · yaklaşık, 2026 sınav verileriyle</span>';
      } else if (girildi) {
        var p = kod === 'tyt' ? tytPuani(grupNet) : kod === 'lgs' ? lgsPuani(grupNet) : kod === 'kpss' ? kpssPuani(grupNet) : null;
        var etiket = kod === 'tyt' ? 'TYT puanın' : kod === 'lgs' ? 'LGS puanın' : 'KPSS P3 puanın';
        if (p != null) puanHtml = '<b>' + puanYaz(p) + '</b><span>' + etiket + ' · yaklaşık, 2026 sınav verileriyle</span>';
      }
      puanKutu.innerHTML = puanHtml;
      puanKutu.hidden = !puanHtml;
      alan.querySelector('.uyari').textContent = hatali ? 'Doğru + yanlış, dersin soru sayısını geçemez.' : '';
      sakla('krn_net_' + kod, kayitYeni);
      // Yalnız kişinin kendi girişi kaydedilir (açılışta dolu gelen eski netler bugünün denemesi sayılmaz)
      if (kullanici === true) {
        if (!girildi) gecmisYaz(kod, null);
        else if (!hatali && td + ty >= 5) { gecmisYaz(kod, tn); olaySay('hesap'); }
      }
      gelisimCiz(gelisimKutu, kod);
    }
    gelisimKutu = alan.querySelector('.gelisim');
    alan.oninput = function () { hesapla(true); }; // sekme değişince eski dinleyici kalmasın
    alan.querySelector('.temizle').onclick = function () {
      Array.prototype.forEach.call(alan.querySelectorAll('input'), function (i) { i.value = ''; });
      hesapla(true);
    };
    hesapla(false);
  }

  // Geri sayım: <div data-sayac="2027-06-19T10:15:00+03:00">
  function sayacKur(kok) {
    var hedef = new Date(kok.getAttribute('data-sayac')).getTime();
    var parca = ['gun', 'saat', 'dk', 'sn'].map(function (k) { return kok.querySelector('[data-k="' + k + '"]'); });
    function tik() {
      var fark = Math.max(0, hedef - Date.now());
      var sn = Math.floor(fark / 1000);
      var v = [Math.floor(sn / 86400), Math.floor(sn % 86400 / 3600), Math.floor(sn % 3600 / 60), sn % 60];
      v.forEach(function (x, i) { if (parca[i]) parca[i].textContent = x; });
      var hafta = document.querySelector('[data-k="hafta"]');
      if (hafta) hafta.textContent = Math.floor(v[0] / 7);
      var pazar = document.querySelector('[data-k="pazar"]');
      if (pazar) pazar.textContent = pazarSayisi(new Date(), new Date(hedef));
    }
    function pazarSayisi(bas, bit) {
      var n = 0, g = new Date(bas.getFullYear(), bas.getMonth(), bas.getDate() + 1);
      while (g < bit) { if (g.getDay() === 0) n++; g.setDate(g.getDate() + 1); }
      return n;
    }
    tik();
    setInterval(tik, 1000);
  }

  // Sınav takvimi: kalan gün + geçenleri soluklaştır + kategori filtresi
  function takvimKur() {
    var simdi = new Date(); simdi.setHours(0, 0, 0, 0);
    document.querySelectorAll('[data-kalan]').forEach(function (td) {
      var p = td.getAttribute('data-kalan').split('-');
      var gun = Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - simdi) / 86400000);
      // data-bitis: aralıklı olay (MEBİ deneme haftası) — başladı ama bitmediyse "Şu an açık"
      var b = td.getAttribute('data-bitis'), bitisGun = gun;
      if (b) { var q = b.split('-'); bitisGun = Math.round((new Date(+q[0], +q[1] - 1, +q[2]) - simdi) / 86400000); }
      td.textContent = gun > 0 ? gun + ' gün' : gun === 0 ? 'Bugün' : bitisGun >= 0 ? 'Şu an açık' : 'Yapıldı';
      if (bitisGun < 0) td.parentNode.classList.add('gecti');
    });
    var f = document.querySelector('[data-filtre]');
    if (!f) return;
    f.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.getAttribute('data-k');
      f.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      document.querySelectorAll('tr[data-kat]').forEach(function (tr) {
        tr.style.display = !k || tr.getAttribute('data-kat') === k ? '' : 'none';
      });
    });
  }

  // Sık yazım hatası: "gmial.com" → "gmail.com". Listedeki gerçek alan adlarına öneri çıkmaz.
  var EPOSTA_ALANLARI = ['gmail.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'yahoo.com'];
  var GECERLI_ALANLAR = EPOSTA_ALANLARI.concat(['ymail.com', 'mail.com', 'email.com', 'live.com', 'msn.com', 'me.com', 'aol.com', 'gmx.com', 'yandex.com', 'proton.me', 'protonmail.com', 'mynet.com']);
  function harfFarki(a, b) {
    var onceki = [], i, j;
    for (j = 0; j <= b.length; j++) onceki[j] = j;
    for (i = 1; i <= a.length; i++) {
      var satir = [i];
      for (j = 1; j <= b.length; j++) {
        satir[j] = Math.min(onceki[j] + 1, satir[j - 1] + 1, onceki[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      onceki = satir;
    }
    return onceki[b.length];
  }
  function epostaOnerisi(eposta) {
    var at = eposta.lastIndexOf('@');
    if (at < 1) return '';
    var alan = eposta.slice(at + 1).toLowerCase();
    if (!alan || GECERLI_ALANLAR.indexOf(alan) !== -1) return '';
    for (var i = 0; i < EPOSTA_ALANLARI.length; i++) {
      if (harfFarki(alan, EPOSTA_ALANLARI[i]) <= 2) return eposta.slice(0, at + 1) + EPOSTA_ALANLARI[i];
    }
    return '';
  }

  function iletisimKur(form) {
    var not = form.querySelector('.iletisim-not');
    var buton = form.querySelector('button[type="submit"]');
    var adres = form.getAttribute('data-iletisim');
    var anahtar = form.getAttribute('data-anahtar');
    var oneriButon = form.querySelector('.eposta-oneri');
    var epostaAlan = form.elements.eposta;
    var oneri = '', gorulenOneri = '', son = null;
    var oneriGoster = function () {
      oneri = epostaOnerisi(epostaAlan.value.trim());
      oneriButon.textContent = oneri ? oneri + ' mu demek istedin?' : '';
      oneriButon.hidden = !oneri;
      return oneri;
    };
    epostaAlan.addEventListener('blur', oneriGoster);
    epostaAlan.addEventListener('input', function () { oneri = ''; oneriButon.hidden = true; });
    oneriButon.addEventListener('click', function () {
      epostaAlan.value = oneri;
      oneri = '';
      oneriButon.hidden = true;
    });
    var geriGetir = function () {
      if (son) ['ad', 'eposta', 'kurum', 'konu', 'mesaj'].forEach(function (k) { form.elements[k].value = son[k]; });
      not.hidden = true;
      gorulenOneri = '';
      epostaAlan.focus();
      epostaAlan.select();
    };
    // Kullanıcı metni yalnız metin düğümü olarak eklenir
    var yaz = function (metin, hata, adres) {
      not.textContent = metin;
      if (adres) {
        var kalin = document.createElement('b');
        kalin.textContent = adres;
        var duzelt = document.createElement('button');
        duzelt.type = 'button';
        duzelt.className = 'iletisim-duzelt';
        duzelt.textContent = 'Adres yanlışsa düzelt';
        duzelt.addEventListener('click', geriGetir);
        not.appendChild(kalin);
        not.appendChild(document.createTextNode(' adresine yazacağız. '));
        not.appendChild(duzelt);
      }
      not.hidden = false;
      not.classList.toggle('hata', !!hata);
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (buton.disabled) return;
      var v = function (ad) { return form.elements[ad].value.trim(); };
      if (!v('ad')) { form.elements.ad.focus(); return; }
      if (!v('eposta')) { form.elements.eposta.focus(); return; }
      if (!v('mesaj')) { form.elements.mesaj.focus(); return; }
      // Öneri bir kez gösterilir; kişi adresinde ısrar ederse ikinci basışta gider
      if (oneriGoster() && gorulenOneri !== v('eposta')) {
        gorulenOneri = v('eposta');
        oneriButon.focus();
        return;
      }
      // Gizli kutu yalnız botlarca işaretlenir: gönderme, başarılı gibi görün
      if (form.elements.botcheck.checked) { yaz('Mesajın geldi, teşekkürler! 🥔'); form.reset(); return; }
      var konu = 'Krononet ' + v('konu') + ' - ' + (v('kurum') || v('ad'));
      if (!anahtar) {
        var govde = v('mesaj') + '\n\n---\nAd: ' + v('ad') + '\nE-posta: ' + v('eposta') + (v('kurum') ? '\nKurum / kanal: ' + v('kurum') : '') + '\nKonu: ' + v('konu');
        window.location.href = 'mailto:' + adres + '?subject=' + encodeURIComponent(konu) + '&body=' + encodeURIComponent(govde);
        yaz('E-posta uygulaman açıldı, göndermeyi unutma.');
        return;
      }
      var gonderilen = { ad: v('ad'), eposta: v('eposta'), kurum: v('kurum'), konu: v('konu'), mesaj: v('mesaj') };
      buton.disabled = true;
      buton.textContent = 'Gönderiliyor…';
      not.hidden = true;
      // JSON yerine FormData: tarayıcı ön kontrol (CORS preflight) isteği yapmaz
      var veri = new FormData();
      [['access_key', anahtar], ['subject', konu], ['from_name', 'Krononet Form'], ['name', v('ad')], ['email', v('eposta')],
        ['kurum', v('kurum') || '-'], ['konu', v('konu')], ['message', v('mesaj')]].forEach(function (a) { veri.append(a[0], a[1]); });
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: veri
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || !j.success) throw new Error('gonderilemedi');
        });
      }).then(function () {
        son = gonderilen;
        form.reset();
        oneriButon.hidden = true;
        yaz('Mesajın geldi! Cevabı ', false, gonderilen.eposta);
      }).catch(function () {
        yaz('Gönderilemedi 🙈 Tekrar dene ya da ' + adres + ' adresine yaz.', true);
      }).then(function () {
        buton.disabled = false;
        buton.textContent = 'Gönder';
      });
    });
  }

  // MEBİ sayfası: açık deneme haftası varsa üstte "bu hafta açık · netini hesapla"
  function mebiAcikKur(kok) {
    var bugun = bugunGun(), acik = [];
    try { acik = JSON.parse(kok.getAttribute('data-haftalar')).filter(function (h) { return h[1] <= bugun && bugun <= h[2]; }); } catch (e) {}
    if (!acik.length) return;
    var ay = function (iso) { var q = iso.split('-'); return new Date(+q[0], +q[1] - 1, +q[2]).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }); };
    kok.innerHTML = acik.map(function (h) {
      return '<a href="' + h[3] + '"><b>📝 MEBİ ' + h[0] + ' denemesi bu hafta açık · ' + ay(h[1]) + ' – ' + ay(h[2]) + '</b><span>Çözünce netini ve puanını hesapla →</span></a>';
    }).join('');
    kok.hidden = false;
  }

  document.querySelectorAll('[data-sinavlar]').forEach(kur);
  document.querySelectorAll('.mebi-acik').forEach(mebiAcikKur);
  document.querySelectorAll('[data-sayac]').forEach(sayacKur);
  document.querySelectorAll('[data-iletisim]').forEach(iletisimKur);
  takvimKur();
})();
