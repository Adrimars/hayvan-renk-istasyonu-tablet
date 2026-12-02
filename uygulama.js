/* ==============================================================================
   Hayvan Renk İstasyonu — tablet (dokunmatik) sürümü
   Orijinal Python/Tkinter sürümünün (v5) mantığı ve duyusal güvenlik ayarları
   birebir korunarak tarayıcıya taşındı. iPad, Android tablet ve Windows tablette
   çalışır; ana ekrana eklenince tam ekran ve çevrimdışı açılır.
   ============================================================================== */
(function () {
  "use strict";

  // ============================================================================
  // 1. DUYUSAL GÜVENLİK VE ETKİNLİK AYARLARI (orijinalle aynı değerler)
  // ============================================================================
  var BASLANGIC_SESI = 0.25;    // 0.0 - 1.0 arası düşük başlangıç sesi
  var MAKSIMUM_SES = 0.45;      // Ani yüksek sesi önlemek için güvenli üst tavan
  var MINIMUM_SES = 0.05;
  var SES_ADIMI = 0.05;
  var BEKLEME_SURESI = 0.85;    // Arka arkaya hızlı basmalarda gürültüyü önler (sn)
  var MAKS_SES_SURESI = 2.2;    // Duyusal rahatlık için üst süre sınırı (sn)
  var FADE_IN_SURESI = 0.14;    // Ani ses başlangıcını yumuşatan giriş süresi (sn)
  var FADE_OUT_SURESI = 0.22;   // Ani kesilmeyi önleyen yumuşak bitiş süresi (sn)
  var DOGRU_GECIS_MS = 2300;    // Doğru cevaptan sonra yeni hayvana geçiş
  var CARPI_MS = 1200;          // Yanlış cevapta çarpının ekranda kalma süresi
  var IPUCU_YANLIS_SAYISI = 2;  // Bu kadar yanlıştan sonra doğru kart gösterilir
  var BASILI_TUT_MS = 1200;     // Yetişkin panelini açmak için basılı tutma süresi
  var PANEL_KAPANMA_MS = 15000; // Yetişkin paneli dokunulmazsa kendiliğinden kapanır
  // Tüm hayvan seslerinin algılanan yüksekliği eşitlenir: biri diğerinden
  // çok daha yüksek çıkıp çocuğu ürkütmesin.
  var HEDEF_SES_RMS = 0.16;
  // Yanlış cevaptaki "dong" sesi, genel ses seviyesine göre %50 daha kısık çalar
  var YANLIS_SES_ORANI = 0.5;

  var GORSEL_KLASORU = "gorseller/";
  var SES_KLASORU = "sesler/";

  // ============================================================================
  // 2. RENK BUTONLARI VE HAYVAN EŞLEŞTİRME LİSTESİ
  // ============================================================================
  var RENK_GRUPLARI = [
    {
      tus: "1", renk_ad: "Yeşil",
      buton_bg: "#7AC78E", buton_hover: "#69B87E", buton_aktif: "#52A368", cerceve_renk: "#4B9660",
      hayvanlar: [
        { ad: "Kurbağa", yedek_simge: "🐸", gorsel: "kurbaga.jpg", ses: "kurbaga.mp3", yedek_ses_turu: "kurbaga" },
        { ad: "Kuş", yedek_simge: "🐦", gorsel: "yesil_kus.jpg", ses: "yesil_kus.wav", yedek_ses_turu: "kus" },
        // ses: null → ses dosyası yok, uygulama içinde yumuşak ses üretilir
        { ad: "Kaplumbağa", yedek_simge: "🐢", gorsel: "kaplumbaga.svg", ses: null, yedek_ses_turu: "kaplumbaga" }
      ]
    },
    {
      tus: "2", renk_ad: "Kırmızı",
      buton_bg: "#E87A7A", buton_hover: "#DC6969", buton_aktif: "#C85252", cerceve_renk: "#B84646",
      hayvanlar: [
        { ad: "Kedi", yedek_simge: "🐱", gorsel: "kedi.jpg", ses: "kedi.mp3", yedek_ses_turu: "kedi" },
        { ad: "Horoz", yedek_simge: "🐓", gorsel: "horoz.jpg", ses: "horoz.mp3", yedek_ses_turu: "horoz" },
        { ad: "Kuş", yedek_simge: "🐦", gorsel: "kirmizi_kus.jpg", ses: "kirmizi_kus.wav", yedek_ses_turu: "kus" }
      ]
    },
    {
      tus: "3", renk_ad: "Sarı",
      buton_bg: "#F5D156", buton_hover: "#ECC33E", buton_aktif: "#D9AE26", cerceve_renk: "#C49B1B",
      hayvanlar: [
        { ad: "Ördek", yedek_simge: "🦆", gorsel: "ordek.jpg", ses: "ordek.wav", yedek_ses_turu: "ordek" },
        { ad: "Arı", yedek_simge: "🐝", gorsel: "ari.jpg", ses: "ari.mp3", yedek_ses_turu: "ari" },
        { ad: "Civciv", yedek_simge: "🐥", gorsel: "civciv.svg", ses: null, yedek_ses_turu: "civciv" }
      ]
    },
    {
      tus: "4", renk_ad: "Beyaz",
      buton_bg: "#FFFFFF", buton_hover: "#F1F4F1", buton_aktif: "#E2E8E2", cerceve_renk: "#9AA89C",
      hayvanlar: [
        { ad: "Köpek", yedek_simge: "🐶", gorsel: "kopek.jpg", ses: "kopek.wav", yedek_ses_turu: "kopek" },
        { ad: "Koyun", yedek_simge: "🐑", gorsel: "koyun.jpg", ses: "koyun.mp3", yedek_ses_turu: "koyun" },
        { ad: "Tavuk", yedek_simge: "🐔", gorsel: "tavuk.svg", ses: null, yedek_ses_turu: "tavuk" }
      ]
    }
  ];

  // Tüm soruları düz bir havuzda topla (her hayvan tam 1 kez yer alır)
  var soruHavuzu = [];
  RENK_GRUPLARI.forEach(function (grup) {
    grup.hayvanlar.forEach(function (h) {
      soruHavuzu.push({
        ad: h.ad, yedek_simge: h.yedek_simge, gorsel: h.gorsel, ses: h.ses,
        yedek_ses_turu: h.yedek_ses_turu, tus: grup.tus, renk_ad: grup.renk_ad,
        anahtar: grup.tus + "_" + h.gorsel
      });
    });
  });

  // ============================================================================
  // 3. KÜÇÜK YARDIMCILAR
  // ============================================================================
  function $(id) { return document.getElementById(id); }
  function simdiSn() { return (window.performance && performance.now ? performance.now() : Date.now()) / 1000; }

  var depo = {
    oku: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    yaz: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* özel sekme vb. */ } }
  };

  function karistir(dizi) { // Fisher–Yates (Python'daki random.shuffle karşılığı)
    for (var i = dizi.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = dizi[i]; dizi[i] = dizi[j]; dizi[j] = t;
    }
    return dizi;
  }

  // ============================================================================
  // 4. SES MOTORU (Web Audio): yumuşak giriş/çıkış, süre sınırı, ses eşitleme
  // ============================================================================
  var Ses = {
    ctx: null,
    ana: null,          // ana ses seviyesi düğümü
    tamponlar: {},      // anahtar -> AudioBuffer
    eslemeKazanci: {},  // anahtar -> ses yüksekliği eşitleme katsayısı
    calan: null,        // { kaynak, zarf }
    seviye: BASLANGIC_SESI,
    sessiz: false,
    yuklemeSozu: null
  };

  Ses.kur = function () {
    if (Ses.ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      // iOS 17+: telefonun sessiz anahtarı açıkken de etkinlik sesi duyulsun
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch (e) { /* desteklenmiyor */ }
    try {
      Ses.ctx = new AC();
    } catch (e) {
      return false;
    }
    Ses.ana = Ses.ctx.createGain();
    Ses.ana.gain.value = Ses.sessiz ? 0 : Ses.seviye;
    // Güvenlik sınırlayıcısı: beklenmedik tepe seslerini bastırır
    var sinirlayici = Ses.ctx.createDynamicsCompressor();
    try {
      sinirlayici.threshold.value = -10;
      sinirlayici.knee.value = 6;
      sinirlayici.ratio.value = 12;
      sinirlayici.attack.value = 0.003;
      sinirlayici.release.value = 0.25;
    } catch (e) { /* eski tarayıcı */ }
    Ses.ana.connect(sinirlayici);
    sinirlayici.connect(Ses.ctx.destination);
    return true;
  };

  // iOS/Android sesi yalnızca bir dokunuş sırasında açar: sessiz bir tampon çal
  Ses.kilidiAc = function () {
    if (!Ses.ctx) return;
    try {
      if (Ses.ctx.state !== "running" && Ses.ctx.resume) Ses.ctx.resume();
      var b = Ses.ctx.createBuffer(1, 1, 22050);
      var s = Ses.ctx.createBufferSource();
      s.buffer = b;
      s.connect(Ses.ctx.destination);
      s.start ? s.start(0) : s.noteOn(0);
    } catch (e) { /* yok say */ }
  };

  function sesCoz(arrayBuffer) {
    return new Promise(function (coz, reddet) {
      try {
        var p = Ses.ctx.decodeAudioData(arrayBuffer, coz, reddet);
        if (p && typeof p.then === "function") p.then(coz, reddet);
      } catch (e) { reddet(e); }
    });
  }

  // En yüksek 100 ms'lik bölümün RMS'ine göre eşitleme katsayısı
  function eslemeHesapla(tampon) {
    var veri = tampon.getChannelData(0);
    var sr = tampon.sampleRate;
    var son = Math.min(veri.length, Math.floor(sr * MAKS_SES_SURESI));
    var pencere = Math.max(1, Math.floor(sr * 0.1));
    var enYuksekRms = 0, tepe = 0;
    for (var bas = 0; bas < son; bas += pencere) {
      var top = 0, bit = Math.min(son, bas + pencere);
      for (var i = bas; i < bit; i++) {
        var v = veri[i];
        top += v * v;
        var a = v < 0 ? -v : v;
        if (a > tepe) tepe = a;
      }
      var rms = Math.sqrt(top / Math.max(1, bit - bas));
      if (rms > enYuksekRms) enYuksekRms = rms;
    }
    if (enYuksekRms < 1e-4) return 1;
    var k = HEDEF_SES_RMS / enYuksekRms;
    k = Math.max(0.3, Math.min(4, k));
    if (tepe * k > 0.92) k = 0.92 / tepe; // kırpılma olmasın
    return k;
  }

  Ses.yukle = function () {
    if (Ses.yuklemeSozu) return Ses.yuklemeSozu;
    if (!Ses.kur()) return (Ses.yuklemeSozu = Promise.resolve());

    // "Dong" uyarısı orijinaldeki gibi her zaman kodla üretilir
    Ses.tamponlar.uyari = yumusakSesUret("tatli_uyari");
    Ses.eslemeKazanci.uyari = YANLIS_SES_ORANI;

    var isler = soruHavuzu.map(function (soru) {
      if (!soru.ses) { // ses dosyası olmayan hayvan: doğrudan yumuşak ses üret
        Ses.tamponlar[soru.anahtar] = yumusakSesUret(soru.yedek_ses_turu);
        Ses.eslemeKazanci[soru.anahtar] = 1;
        return Promise.resolve();
      }
      return fetch(SES_KLASORU + soru.ses)
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(sesCoz)
        .then(function (tampon) {
          Ses.tamponlar[soru.anahtar] = tampon;
          Ses.eslemeKazanci[soru.anahtar] = eslemeHesapla(tampon);
        })
        .catch(function () {
          // Dosya yoksa ya da çözülemezse yumuşak yedek ses üret
          Ses.tamponlar[soru.anahtar] = yumusakSesUret(soru.yedek_ses_turu);
          Ses.eslemeKazanci[soru.anahtar] = 1;
          Ses.yedekKullanilan = (Ses.yedekKullanilan || []).concat(soru.anahtar);
        });
    });
    Ses.yuklemeSozu = Promise.all(isler);
    return Ses.yuklemeSozu;
  };

  // Orijinaldeki sin^1.5 yumuşak zarf eğrisi (artan: 0 -> 1, azalan: 1 -> 0)
  function zarfEgrisi(n, artan) {
    var e = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var x = i / (n - 1);
      e[i] = Math.pow(Math.sin((Math.PI / 2) * (artan ? x : 1 - x)), 1.5);
    }
    return e;
  }
  var GIRIS_EGRISI = zarfEgrisi(64, true);
  var CIKIS_EGRISI = zarfEgrisi(64, false);

  Ses.durdur = function () {
    if (!Ses.calan || !Ses.ctx) return;
    var c = Ses.calan;
    Ses.calan = null;
    try {
      var t = Ses.ctx.currentTime;
      c.zarf.gain.cancelScheduledValues(t);
      c.zarf.gain.setValueAtTime(c.zarf.gain.value, t);
      c.zarf.gain.linearRampToValueAtTime(0, t + 0.06); // tık sesi olmadan kes
      c.kaynak.stop(t + 0.07);
    } catch (e) { /* zaten bitmiş */ }
  };

  Ses.cal = function (anahtar) {
    if (Ses.sessiz || !Ses.ctx) return;
    var tampon = Ses.tamponlar[anahtar];
    if (!tampon) return;
    if (Ses.ctx.state !== "running" && Ses.ctx.resume) Ses.ctx.resume();
    Ses.durdur();

    var ctx = Ses.ctx;
    var t = ctx.currentTime + 0.01;
    var sure = Math.min(tampon.duration, MAKS_SES_SURESI);
    var giris = anahtar === "uyari" ? 0.03 : FADE_IN_SURESI;
    var cikis = FADE_OUT_SURESI;
    if (giris + cikis > sure) { // çok kısa seslerde zarfı orantılı küçült
      var oran = sure / (giris + cikis) * 0.98;
      giris *= oran; cikis *= oran;
    }

    var kaynak = ctx.createBufferSource();
    kaynak.buffer = tampon;
    var zarf = ctx.createGain();
    var esleme = ctx.createGain();
    esleme.gain.value = Ses.eslemeKazanci[anahtar] || 1;

    zarf.gain.value = 0;
    try {
      zarf.gain.setValueCurveAtTime(GIRIS_EGRISI, t, giris);
      zarf.gain.setValueCurveAtTime(CIKIS_EGRISI, t + sure - cikis, cikis);
    } catch (e) {
      zarf.gain.cancelScheduledValues(0);
      zarf.gain.setValueAtTime(0, t);
      zarf.gain.linearRampToValueAtTime(1, t + giris);
      zarf.gain.setValueAtTime(1, t + sure - cikis);
      zarf.gain.linearRampToValueAtTime(0, t + sure);
    }

    kaynak.connect(zarf);
    zarf.connect(esleme);
    esleme.connect(Ses.ana);
    kaynak.start(t, 0, sure);
    kaynak.stop(t + sure + 0.02);

    var kayit = { kaynak: kaynak, zarf: zarf };
    Ses.calan = kayit;
    kaynak.onended = function () { if (Ses.calan === kayit) Ses.calan = null; };
  };

  Ses.seviyeUygula = function () {
    if (!Ses.ana) return;
    var hedef = Ses.sessiz ? 0 : Ses.seviye;
    var t = Ses.ctx.currentTime;
    try {
      Ses.ana.gain.cancelScheduledValues(t);
      Ses.ana.gain.setTargetAtTime(hedef, t, 0.05);
    } catch (e) { Ses.ana.gain.value = hedef; }
  };

  // ----------------------------------------------------------------------------
  // Yedek ses üretici (orijinal yumusak_ses_uret fonksiyonunun birebir karşılığı)
  // ----------------------------------------------------------------------------
  function zarfUygula(ornekler, sr, fadeIn, fadeOut) {
    var n = ornekler.length;
    if (!n) return ornekler;
    var inLen = Math.min(n, Math.floor(sr * fadeIn));
    var outLen = Math.min(n, Math.floor(sr * fadeOut));
    for (var i = 0; i < inLen; i++) {
      ornekler[i] *= Math.pow(Math.sin((Math.PI / 2) * ((i + 1) / Math.max(1, inLen))), 1.5);
    }
    for (var j = 0; j < outLen; j++) {
      ornekler[n - 1 - j] *= Math.pow(Math.sin((Math.PI / 2) * ((j + 1) / Math.max(1, outLen))), 1.5);
    }
    return ornekler;
  }

  function yumusakSesUret(tur) {
    var sr = 44100;
    var s = [];

    function ton(fBas, fSon, sure, amp, vibrato) {
      amp = amp == null ? 0.26 : amp;
      vibrato = vibrato || 0;
      var n = Math.floor(sr * sure);
      for (var i = 0; i < n; i++) {
        var t = i / sr;
        var ilerleme = i / Math.max(1, n - 1);
        var env = Math.pow(Math.sin(Math.PI * ilerleme), 0.85);
        var f = fBas + (fSon - fBas) * ilerleme;
        if (vibrato > 0) f += Math.sin(2 * Math.PI * 6.0 * t) * vibrato;
        var v = 0.82 * Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(2 * Math.PI * (f * 1.5) * t);
        s.push(v * amp * env);
      }
    }
    function sessizlik(sure) { var n = Math.floor(sr * sure); for (var i = 0; i < n; i++) s.push(0); }

    if (tur === "kurbaga") { ton(205, 250, 0.17, 0.24); sessizlik(0.09); ton(215, 260, 0.17, 0.24); }
    else if (tur === "kus") { ton(610, 710, 0.13, 0.20); sessizlik(0.07); ton(670, 590, 0.15, 0.20); sessizlik(0.06); ton(650, 730, 0.15, 0.21); }
    else if (tur === "kedi") { ton(400, 510, 0.22, 0.24); ton(510, 380, 0.32, 0.22); }
    else if (tur === "horoz") { ton(360, 405, 0.14, 0.22); sessizlik(0.06); ton(405, 470, 0.14, 0.22); sessizlik(0.06); ton(470, 540, 0.20, 0.23); sessizlik(0.06); ton(510, 420, 0.25, 0.20); }
    else if (tur === "ordek") { ton(295, 265, 0.16, 0.24); sessizlik(0.09); ton(285, 255, 0.17, 0.24); }
    else if (tur === "ari") { ton(225, 242, 0.42, 0.20, 8.5); }
    else if (tur === "kopek") { ton(225, 280, 0.13, 0.24); sessizlik(0.12); ton(220, 270, 0.14, 0.24); }
    else if (tur === "koyun") { ton(315, 300, 0.44, 0.24, 6.5); }
    // --- Yeni hayvanlar: kulağı yormayan, orta tizlikte yumuşak sesler ---
    else if (tur === "civciv") { // "cik cik cik"
      ton(1500, 1750, 0.09, 0.15); sessizlik(0.09);
      ton(1520, 1780, 0.09, 0.15); sessizlik(0.09);
      ton(1480, 1720, 0.10, 0.15);
    }
    else if (tur === "tavuk") { // "gıt gıt gıdaak"
      ton(430, 380, 0.08, 0.22); sessizlik(0.10);
      ton(430, 380, 0.08, 0.22); sessizlik(0.12);
      ton(470, 540, 0.12, 0.22); ton(540, 400, 0.22, 0.20);
    }
    else if (tur === "kaplumbaga") {
      // Kaplumbağa ses çıkarmaz: hatadaki "dong"dan ayırt edilen, yükselen tatlı iki nota (Do5 → Sol5)
      var notalar = [[523.25, 0], [783.99, 0.22]];
      var toplam = Math.floor(sr * 0.95);
      for (var p = 0; p < toplam; p++) s.push(0);
      notalar.forEach(function (nota) {
        var bas = Math.floor(sr * nota[1]);
        for (var q = bas; q < toplam; q++) {
          var tt = (q - bas) / sr;
          var atk = Math.min(1, tt / 0.012);
          s[q] += 0.30 * atk * Math.exp(-4.2 * tt) *
                  (0.85 * Math.sin(2 * Math.PI * nota[0] * tt) + 0.15 * Math.sin(2 * Math.PI * nota[0] * 2 * tt));
        }
      });
    }
    else if (tur === "tatli_uyari") {
      // Belirgin ama yumuşak ve sakin "dong" çanı tınısı (C4)
      var n = Math.floor(sr * 0.85), f0 = 261.63;
      for (var i = 0; i < n; i++) {
        var t = i / sr;
        var atak = Math.min(1, t / 0.018);
        var v = 0.70 * Math.exp(-3.1 * t) * Math.sin(2 * Math.PI * f0 * t) +
                0.20 * Math.exp(-6.2 * t) * Math.sin(2 * Math.PI * (f0 * 2.0) * t) +
                0.10 * Math.exp(-10.5 * t) * Math.sin(2 * Math.PI * (f0 * 2.98) * t);
        s.push(v * 0.42 * atak);
      }
    }

    zarfUygula(s, sr, tur === "tatli_uyari" ? 0.03 : FADE_IN_SURESI, FADE_OUT_SURESI);
    s = s.slice(0, Math.floor(sr * MAKS_SES_SURESI));
    var uzunluk = Math.max(1, s.length);
    var tampon = Ses.ctx.createBuffer(1, uzunluk, sr);
    var kanal = tampon.getChannelData(0);
    for (var k = 0; k < s.length; k++) kanal[k] = Math.max(-0.92, Math.min(0.92, s[k]));
    return tampon;
  }

  // ============================================================================
  // 5. ARAYÜZ
  // ============================================================================
  var el = {
    sahne: $("sahne"),
    img: $("hayvanImg"),
    yedek: $("yedekSimge"),
    carpi: $("carpi"),
    bant: $("bant"),
    kartlar: $("kartlar"),
    baslangic: $("baslangic"),
    baslaBtn: $("baslaBtn"),
    yetiskinDugme: $("yetiskinDugme"),
    panel: $("yetiskinPanel"),
    perde: $("panelPerde"),
    sesEtiket: $("sesEtiket"),
    sessizBtn: $("sessizBtn"),
    tamEkranBtn: $("tamEkranBtn")
  };

  var renkKartlari = {}; // tus -> { grup, dugme }
  var basladi = false;

  // Görselleri önceden yükle: soru değişince bekleme/titreme olmasın
  var gorselOnbellek = {};
  soruHavuzu.forEach(function (soru) {
    if (gorselOnbellek[soru.gorsel]) return;
    var im = new Image();
    var kayit = { img: im, durum: "yukleniyor" };
    im.onload = function () { kayit.durum = "hazir"; };
    im.onerror = function () { kayit.durum = "hata"; };
    im.src = GORSEL_KLASORU + soru.gorsel;
    gorselOnbellek[soru.gorsel] = kayit;
  });

  // Bir öğeye "parmak değdi" geri bildirimi ekler (en az 160 ms görünür)
  function basiliGeriBildirim(dugme, kosul) {
    var kaldirZamani = 0, zamanlayici = null;
    function birak() {
      var kalan = kaldirZamani - Date.now();
      clearTimeout(zamanlayici);
      if (kalan > 0) zamanlayici = setTimeout(function () { dugme.classList.remove("basili"); }, kalan);
      else dugme.classList.remove("basili");
    }
    dugme.addEventListener("pointerdown", function (e) {
      if (!e.isPrimary) return;
      if (kosul && !kosul()) return;
      clearTimeout(zamanlayici);
      kaldirZamani = Date.now() + 160;
      dugme.classList.add("basili");
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ad) {
      dugme.addEventListener(ad, birak);
    });
  }

  function kartlariOlustur() {
    RENK_GRUPLARI.forEach(function (grup) {
      var d = document.createElement("button");
      d.type = "button";
      d.className = "renk-kart";
      d.setAttribute("aria-label", grup.renk_ad);
      d.style.setProperty("--kart-bg-renk", grup.buton_bg);
      d.style.setProperty("--kart-hover", grup.buton_hover);
      d.style.setProperty("--kart-aktif", grup.buton_aktif);
      d.style.setProperty("--kart-cerceve", grup.cerceve_renk);

      // Dokunmatik: parmak değdiği an tepki ver (tıklama gecikmesi yok).
      // Yalnızca birincil dokunuş sayılır: avuç içi / ikinci parmak yok sayılır.
      d.addEventListener("pointerdown", function (e) {
        if (!e.isPrimary) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.preventDefault();
        butonaBasildi(grup.tus);
      });
      // Klavye ile (Tab + Enter/Boşluk) kullanım
      d.addEventListener("click", function (e) {
        if (e.detail === 0) butonaBasildi(grup.tus);
      });
      basiliGeriBildirim(d, function () { return basladi && !durum.dogruGecisBekliyor; });

      el.kartlar.appendChild(d);
      renkKartlari[grup.tus] = { grup: grup, dugme: d };
    });
  }

  function kartlariSifirla() {
    Object.keys(renkKartlari).forEach(function (tus) {
      renkKartlari[tus].dugme.classList.remove("dogru", "ipucu", "basili");
    });
  }

  var gorselGecisZamanlayici = null;
  function sahneGorseliniAyarla(soru, gecisli) {
    clearTimeout(gorselGecisZamanlayici);
    var kayit = gorselOnbellek[soru.gorsel];

    function goster() {
      if (kayit && kayit.durum !== "hata") {
        el.yedek.hidden = true;
        el.img.alt = soru.ad;
        el.img.src = kayit.img.src;
        var gorunurYap = function () { el.img.classList.add("gorunur"); };
        if (el.img.decode) el.img.decode().then(gorunurYap, gorunurYap);
        else gorunurYap();
        el.img.onerror = function () { yedegeGec(); };
      } else {
        yedegeGec();
      }
    }
    function yedegeGec() {
      el.img.classList.remove("gorunur");
      el.img.removeAttribute("src");
      el.yedek.textContent = soru.yedek_simge;
      el.yedek.hidden = false;
    }

    if (gecisli && el.img.classList.contains("gorunur")) {
      el.img.classList.remove("gorunur"); // yumuşak çapraz geçiş
      gorselGecisZamanlayici = setTimeout(goster, 280);
    } else {
      goster();
    }
  }

  var carpiZamanlayici = null;
  function carpiGizle() {
    clearTimeout(carpiZamanlayici);
    el.carpi.classList.remove("gorunur");
  }
  function carpiGoster() {
    carpiGizle();
    el.carpi.classList.add("gorunur");
    carpiZamanlayici = setTimeout(carpiGizle, CARPI_MS);
  }

  function bantAyarla(tur) {
    el.bant.classList.remove("dogru", "yanlis");
    if (tur) el.bant.classList.add(tur);
  }

  // ============================================================================
  // 6. OYUN MANTIĞI (orijinaldeki deste/karıştırma kuralları birebir)
  // ============================================================================
  var durum = {
    aktifSoru: null,
    soruDestesi: [],
    dogruGecisBekliyor: false,
    yanlisSayisi: 0,
    sonTetikleme: -Infinity,
    gecisZamanlayici: null
  };

  function yeniSoruGoster(ilk) {
    clearTimeout(durum.gecisZamanlayici);
    durum.dogruGecisBekliyor = false;
    durum.yanlisSayisi = 0;
    carpiGizle();
    kartlariSifirla();

    var deste = durum.soruDestesi;
    var aktif = durum.aktifSoru;

    if (!deste.length) {
      deste = durum.soruDestesi = karistir(soruHavuzu.slice());
      // Yeni destenin ilk sorusu bir önceki hayvan ya da aynı renk olmasın
      if (aktif && deste.length > 1) {
        var ilkAday = deste[deste.length - 1];
        if (ilkAday.anahtar === aktif.anahtar || ilkAday.tus === aktif.tus) {
          for (var i = 0; i < deste.length; i++) {
            if (deste[i].anahtar !== aktif.anahtar && deste[i].tus !== aktif.tus) {
              var t = deste[deste.length - 1]; deste[deste.length - 1] = deste[i]; deste[i] = t;
              break;
            }
          }
        }
      }
    }

    var secilen = deste.pop();

    // Aynı renk arka arkaya iki kez gelmesin
    if (deste.length && secilen.tus === deste[deste.length - 1].tus) {
      for (var j = 0; j < deste.length; j++) {
        if (deste[j].tus !== secilen.tus) {
          var t2 = deste[deste.length - 1]; deste[deste.length - 1] = deste[j]; deste[j] = t2;
          break;
        }
      }
    }

    durum.aktifSoru = secilen;
    el.sahne.classList.remove("dogru");
    bantAyarla(null);
    sahneGorseliniAyarla(secilen, !ilk);
  }

  function butonaBasildi(tus) {
    if (!basladi || durum.dogruGecisBekliyor || !durum.aktifSoru) return;
    if (panelAcik()) return;

    var simdi = simdiSn();
    if (simdi - durum.sonTetikleme < BEKLEME_SURESI) return;
    durum.sonTetikleme = simdi;

    if (Ses.ctx && Ses.ctx.state !== "running" && Ses.ctx.resume) Ses.ctx.resume();

    var basilan = renkKartlari[tus];
    if (tus === durum.aktifSoru.tus) {
      durum.dogruGecisBekliyor = true;
      basilan.dugme.classList.remove("ipucu");
      basilan.dugme.classList.add("dogru");
      carpiGizle();
      el.sahne.classList.add("dogru");
      bantAyarla("dogru");
      Ses.cal(durum.aktifSoru.anahtar);
      durum.gecisZamanlayici = setTimeout(function () { yeniSoruGoster(false); }, DOGRU_GECIS_MS);
    } else {
      durum.yanlisSayisi += 1;
      bantAyarla("yanlis");
      carpiGoster();
      if (durum.yanlisSayisi >= IPUCU_YANLIS_SAYISI) {
        renkKartlari[durum.aktifSoru.tus].dugme.classList.add("ipucu");
      }
      Ses.cal("uyari");
    }
  }

  // ============================================================================
  // 7. YETİŞKİN KONTROLLERİ (ses, sessiz, atla, tam ekran)
  // ============================================================================
  function sesMetni() {
    if (Ses.sessiz) return "%0";
    return "%" + Math.round((Ses.seviye / MAKSIMUM_SES) * 100);
  }

  function sesGostergesiniGuncelle() {
    el.sesEtiket.textContent = sesMetni();
    el.sessizBtn.classList.toggle("sessiz", Ses.sessiz);
    el.sessizBtn.setAttribute("aria-pressed", Ses.sessiz ? "true" : "false");
  }

  function sesDegistir(fark) {
    Ses.sessiz = false;
    Ses.seviye = Math.max(MINIMUM_SES, Math.min(MAKSIMUM_SES, Math.round((Ses.seviye + fark) * 100) / 100));
    Ses.seviyeUygula();
    depo.yaz("hri_ses", String(Ses.seviye));
    depo.yaz("hri_sessiz", "0");
    sesGostergesiniGuncelle();
  }

  function sessizAcKapat() {
    Ses.sessiz = !Ses.sessiz;
    if (Ses.sessiz) Ses.durdur();
    Ses.seviyeUygula();
    depo.yaz("hri_sessiz", Ses.sessiz ? "1" : "0");
    sesGostergesiniGuncelle();
  }

  // Kayıtlı ses ayarı (yine de güvenli aralıkta tutulur)
  (function () {
    var kayitli = parseFloat(depo.oku("hri_ses"));
    if (!isNaN(kayitli)) Ses.seviye = Math.max(MINIMUM_SES, Math.min(MAKSIMUM_SES, kayitli));
    Ses.sessiz = depo.oku("hri_sessiz") === "1";
  })();

  var panelZamanlayici = null;
  function panelAcik() { return !el.panel.hidden; }
  function panelZamanlayiciyiYenile() {
    clearTimeout(panelZamanlayici);
    panelZamanlayici = setTimeout(paneliKapat, PANEL_KAPANMA_MS);
  }
  function paneliAc() {
    el.panel.hidden = false;
    el.perde.hidden = false;
    sesGostergesiniGuncelle();
    panelZamanlayiciyiYenile();
  }
  function paneliKapat() {
    clearTimeout(panelZamanlayici);
    el.panel.hidden = true;
    el.perde.hidden = true;
  }

  function yetiskinKontrolleriniBagla() {
    var tutZamanlayici = null;
    var d = el.yetiskinDugme;
    d.style.setProperty("--basili-tut-ms", BASILI_TUT_MS + "ms");

    function iptal() {
      clearTimeout(tutZamanlayici);
      d.classList.remove("basiliyor");
    }
    d.addEventListener("pointerdown", function (e) {
      if (!e.isPrimary) return;
      e.preventDefault();
      if (panelAcik()) { paneliKapat(); return; }
      d.classList.add("basiliyor");
      clearTimeout(tutZamanlayici);
      tutZamanlayici = setTimeout(function () { iptal(); paneliAc(); }, BASILI_TUT_MS);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ad) { d.addEventListener(ad, iptal); });
    d.addEventListener("click", function (e) { if (e.detail === 0) paneliAc(); }); // klavye
    d.addEventListener("contextmenu", function (e) { e.preventDefault(); });

    // Perdeye dokunmak paneli kapatır; alttaki karta cevap olarak geçmez
    el.perde.addEventListener("pointerdown", function (e) { e.preventDefault(); paneliKapat(); });

    function panelDugmesi(id, is) {
      var b = $(id);
      basiliGeriBildirim(b);
      b.addEventListener("click", function () { is(); panelZamanlayiciyiYenile(); });
    }
    panelDugmesi("sesAzalt", function () { sesDegistir(-SES_ADIMI); });
    panelDugmesi("sesArtir", function () { sesDegistir(SES_ADIMI); });
    panelDugmesi("sessizBtn", sessizAcKapat);
    panelDugmesi("atlaBtn", function () { yeniSoruGoster(false); paneliKapat(); });
    panelDugmesi("panelKapat", paneliKapat);
    panelDugmesi("tamEkranBtn", tamEkranAcKapat);

    if (!tamEkranDestekli()) el.tamEkranBtn.hidden = true;
  }

  // ============================================================================
  // 8. TABLET ÖZELLİKLERİ: tam ekran, ekran açık kalsın, arka plana geçiş
  // ============================================================================
  function tamEkranDestekli() {
    var k = document.documentElement;
    return !!(k.requestFullscreen || k.webkitRequestFullscreen);
  }
  function tamEkrandaMi() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function tamEkranaGec() {
    var k = document.documentElement;
    try {
      var p = k.requestFullscreen ? k.requestFullscreen({ navigationUI: "hide" }) :
              k.webkitRequestFullscreen ? k.webkitRequestFullscreen() : null;
      if (p && p.catch) p.catch(function () {});
    } catch (e) { /* desteklenmiyor */ }
  }
  function tamEkranAcKapat() {
    try {
      if (tamEkrandaMi()) {
        var p = document.exitFullscreen ? document.exitFullscreen() :
                document.webkitExitFullscreen ? document.webkitExitFullscreen() : null;
        if (p && p.catch) p.catch(function () {});
      } else {
        tamEkranaGec();
      }
    } catch (e) { /* yok say */ }
  }

  var ekranKilidi = null;
  function ekraniAcikTut() {
    try {
      if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen").then(function (k) { ekranKilidi = k; }, function () {});
    } catch (e) { /* desteklenmiyor */ }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      if (basladi) ekraniAcikTut();
    } else {
      Ses.durdur();
    }
  });

  // ============================================================================
  // 9. KLAVYE KISAYOLLARI (harici klavye / bilgisayar için: 1-4, M, -, +, Boşluk)
  // ============================================================================
  document.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    var ch = (e.key || "").toLowerCase();
    if (!basladi) {
      if (ch === " " || ch === "enter") { e.preventDefault(); basla(); }
      return;
    }
    if (renkKartlari[ch]) { e.preventDefault(); butonaBasildi(ch); }
    else if (ch === "m") sessizAcKapat();
    else if (ch === "-" || ch === "_") sesDegistir(-SES_ADIMI);
    else if (ch === "+" || ch === "=") sesDegistir(SES_ADIMI);
    else if (ch === " ") { e.preventDefault(); yeniSoruGoster(false); }
    else if (ch === "escape") paneliKapat();
  });

  // ============================================================================
  // 10. DOKUNMATİK KORUMALAR: yakınlaştırma, uzun basma menüsü, çift dokunma
  // ============================================================================
  document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); }); // iOS kıstırma
  document.addEventListener("dblclick", function (e) { e.preventDefault(); });
  document.addEventListener("touchmove", function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });

  // ============================================================================
  // 11. BAŞLAT
  // ============================================================================
  function basla() {
    if (basladi) return;
    basladi = true;
    Ses.kur();
    Ses.kilidiAc();
    Ses.seviyeUygula();
    Ses.yukle();
    tamEkranaGec();
    ekraniAcikTut();
    document.getElementById("duzen").removeAttribute("aria-hidden");
    el.baslangic.classList.add("kapaniyor");
    setTimeout(function () { el.baslangic.hidden = true; }, 500);
    // Başlat dokunuşu hemen bir karta cevap olarak sayılmasın
    durum.sonTetikleme = simdiSn() - BEKLEME_SURESI + 0.35;
  }

  basiliGeriBildirim(el.baslaBtn);
  // Ses kilidi tarayıcılarda "click" sırasında güvenilir açılır
  // (iOS'ta pointerdown'u engellemek click'i de engelleyebilir, o yüzden dokunmuyoruz)
  el.baslaBtn.addEventListener("click", basla);

  // iPad kilitlenip açılınca / uygulama değiştirilince ses bağlamı "askıya" alınır.
  // iOS yalnızca parmak kalkarken (pointerup/touchend) sesi yeniden açmaya izin verir.
  function sesiCanlandir() {
    if (basladi && Ses.ctx && Ses.ctx.state !== "running" && Ses.ctx.resume) {
      try { Ses.ctx.resume(); } catch (e) { /* yok say */ }
    }
  }
  document.addEventListener("pointerup", sesiCanlandir, { passive: true });
  document.addEventListener("touchend", sesiCanlandir, { passive: true });

  kartlariOlustur();
  yetiskinKontrolleriniBagla();
  sesGostergesiniGuncelle();
  yeniSoruGoster(true);

  // Sesleri önceden indirip çözmeye başla (çalma, ilk dokunuşta açılır)
  try { Ses.yukle(); } catch (e) { /* ilk dokunuşta yeniden denenir */ }

  // Çevrimdışı çalışma (ana ekrana eklenince internet gerekmez)
  // (bilgisayarda geliştirirken eski dosyalar önbellekte takılı kalmasın diye localhost'ta kapalı)
  var yerelGelistirme = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if ("serviceWorker" in navigator && location.protocol !== "file:" && !yerelGelistirme) {
    // Daha önce yüklenmiş bir sürüm varsa ve yenisi geldiyse: çocuk henüz ▶'ye
    // basmadıysa sayfayı sessizce yenile, böylece güncelleme hemen görünür.
    var oncedenYukluydu = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (oncedenYukluydu && !basladi) location.reload();
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (kayit) {
        try { kayit.update(); } catch (e) { /* yok say */ }
      }).catch(function () {});
    });
    // Uygulama uzun süre açık kalıp tekrar öne gelince de güncelleme kontrol et
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible" && navigator.serviceWorker.getRegistration) {
        navigator.serviceWorker.getRegistration().then(function (k) { if (k) k.update(); }).catch(function () {});
      }
    });
  }

  // Test/teşhis için dışa açık küçük arayüz
  window.HRI = { Ses: Ses, durum: durum, soruHavuzu: soruHavuzu, gorselOnbellek: gorselOnbellek };
})();
