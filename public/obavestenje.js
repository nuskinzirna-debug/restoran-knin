// Obaveštenje o radovima na putu (privremeno).
// Prikazuje se jednom po poseti (sessionStorage). Posle zatvaranja ostaje malo dugme „🚧“ dole levo.
// Automatski prestaje da se prikazuje posle datuma DO (uključujući taj dan).
// Za produženje: promeniti DO. Za gašenje odmah: staviti AKTIVNO = false.
(function () {
  var AKTIVNO = true;
  var DO = '2027-01-31'; // poslednji dan prikazivanja
  if (!AKTIVNO || new Date() > new Date(DO + 'T23:59:59')) return;

  var KEY = 'knin-radovi-zatvoreno';
  // Navigacija: obavezno preko tačke u Mikole Kočiša, da Google ne vodi kroz Hajduk Veljkovu.
  var NAV = 'https://www.google.com/maps/dir/?api=1&destination=45.25405,19.82101&waypoints=45.253197,19.819523&travelmode=driving';

  var T = {
    sr: {
      title: 'Radovi na putu – izmenjen prilaz',
      txt: 'Zbog radova se trenutno <b>ne može ući iz Hajduk Veljkove ulice</b>. Do nas dolazite <b>sa Futoške ulice, preko ulice Mikole Kočiša</b>. Radimo normalno, svakog dana 08–23h!',
      nav: 'Pokaži put', call: 'Pozovi', ok: 'Razumem', pill: 'Prilaz', closed: 'zatvoreno', close: 'Zatvori', route: 'put do nas', shut: 'zatvoreno'
    },
    en: {
      title: 'Road works – changed access',
      txt: 'Due to road works, <b>there is no entry from Hajduk Veljkova street</b> at the moment. Please come <b>from Futoška street, via Mikole Kočiša street</b>. We are open as usual, every day 08–23h!',
      nav: 'Show route', call: 'Call us', ok: 'Got it', pill: 'Access', closed: 'closed', close: 'Close', route: 'route to us', shut: 'closed'
    },
    ru: {
      title: 'Дорожные работы – изменён проезд',
      txt: 'Из-за дорожных работ <b>въезд с улицы Хайдук Велькова сейчас закрыт</b>. Подъезжайте к нам <b>с улицы Футошка, через улицу Миколе Кочиша</b>. Мы работаем как обычно, каждый день 08–23!',
      nav: 'Маршрут', call: 'Позвонить', ok: 'Понятно', pill: 'Проезд', closed: 'закрыто', close: 'Закрыть', route: 'путь к нам', shut: 'закрыто'
    }
  };
  function lang() {
    var l = (document.documentElement.lang || 'sr').slice(0, 2);
    return T[l] ? l : 'sr';
  }
  function seen() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function mark() { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }

  // Skica (nije u razmeri): Futoška dole, Mikole Kočiša levo, Hajduk Veljkova desno (zatvoreno).
  function mapa(t) {
    return '' +
      '<svg viewBox="0 0 320 210" role="img" aria-label="' + t.title + '" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="320" height="210" rx="6" fill="#f3efe8"/>' +
      // blokovi
      '<g fill="#e4ddd1"><rect x="78" y="14" width="186" height="92" rx="3"/><rect x="78" y="134" width="186" height="42" rx="3"/><rect x="8" y="14" width="40" height="162" rx="3"/></g>' +
      // ulice
      '<g stroke="#ffffff" stroke-width="16" stroke-linecap="square" fill="none">' +
      '<path d="M0 192H320"/><path d="M62 0V192"/><path d="M282 0V192"/><path d="M62 120H282"/></g>' +
      '<g stroke="#cfc6b8" stroke-width="1" fill="none"><path d="M0 184H320M0 200H320"/></g>' +
      // zatvoren deo: Hajduk Veljkova + ulaz s te strane
      '<path d="M282 8V184" stroke="#c0392b" stroke-width="5" stroke-dasharray="9 6"/>' +
      '<path d="M222 120H274" stroke="#c0392b" stroke-width="5" stroke-dasharray="7 5"/>' +
      '<g stroke="#c0392b" stroke-width="5" stroke-linecap="round"><path d="M236 106l24 28M260 106l-24 28"/></g>' +
      // ruta: Futoška -> Mikole Kočiša -> do restorana
      '<path d="M112 192H62V120H176" stroke="#2e8b57" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M174 110l14 10-14 10z" fill="#2e8b57"/>' +
      // restoran + parking
      '<circle cx="196" cy="98" r="11" fill="#2a1712"/><circle cx="196" cy="98" r="4" fill="#e1ad66"/>' +
      '<text x="196" y="80" text-anchor="middle" font-size="13" font-weight="700" fill="#2a1712">KNIN</text>' +
      '<rect x="186" y="134" width="20" height="18" rx="3" fill="#2b5fa8"/><text x="196" y="148" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">P</text>' +
      // nazivi ulica
      '<g font-size="10.5" fill="#3a3330" font-family="Arial,sans-serif">' +
      '<text x="250" y="206" text-anchor="middle" font-weight="700">Futoška</text>' +
      '<text transform="translate(56 66) rotate(-90)" text-anchor="middle" font-weight="700" fill="#1f6b41">Mikole Kočiša</text>' +
      '<text transform="translate(300 96) rotate(90)" text-anchor="middle" fill="#c0392b" font-weight="700">Hajduk Veljkova – ' + t.closed + '</text>' +
      '</g></svg>';
  }

  var css = '' +
    '#kn-rad-bg{position:fixed;inset:0;z-index:2147483100;display:grid;place-items:center;padding:16px;background:rgba(20,14,12,.62);animation:knf .25s ease}' +
    '#kn-rad{position:relative;width:min(440px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#2a1712;color:#f8f4f4;border:1px solid #7d5411;border-radius:8px;padding:20px;box-shadow:0 18px 44px rgba(0,0,0,.45);font:15px/1.5 "Lora",Georgia,serif}' +
    '#kn-rad h2{margin:0 34px 8px 0;font:600 25px/1.15 "Cormorant Garamond",Georgia,serif;color:#facb8d}' +
    '#kn-rad p{margin:0 0 12px}#kn-rad b{color:#ffe3bf}' +
    '#kn-rad .kr-map{position:relative;height:250px;margin:0 0 8px;border-radius:6px;overflow:hidden;background:#f3efe8;color:#201f1d;font:13px/1.3 Arial,sans-serif}' +
    '#kn-rad .kr-map>svg{display:block;width:100%;height:100%}' +
    '#kn-rad .kr-leg{display:flex;flex-wrap:wrap;gap:4px 16px;margin:0 0 14px;font-size:13px;opacity:.9}' +
    '#kn-rad .kr-leg i{display:inline-block;width:22px;height:5px;margin-right:6px;vertical-align:middle;border-radius:3px}' +
    '#kn-rad .kr-leg .g{background:#2e8b57}#kn-rad .kr-leg .r{background:repeating-linear-gradient(90deg,#c0392b 0 6px,transparent 6px 10px)}' +
    '#kn-rad .kr-tt{background:rgba(255,255,255,.92);border:0;box-shadow:0 1px 4px rgba(0,0,0,.3);font:700 11px/1.2 Arial,sans-serif;color:#3a3330;padding:2px 6px}' +
    '#kn-rad .kr-tt:before{display:none}#kn-rad .kr-red{color:#c0392b}#kn-rad .kr-green{color:#1f6b41}' +
    '#kn-rad .kr-x-ico{width:30px;height:30px;border-radius:50%;background:#c0392b;color:#fff;font:700 17px/30px Arial,sans-serif;text-align:center;box-shadow:0 1px 5px rgba(0,0,0,.4)}' +
    '#kn-rad .kr-pin{width:54px;height:26px;border-radius:5px;background:#2a1712;color:#facb8d;border:2px solid #c28d41;font:700 13px/22px Arial,sans-serif;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.45)}' +
    '#kn-rad .kr-p{width:22px;height:22px;border-radius:4px;background:#2b5fa8;color:#fff;font:700 14px/22px Arial,sans-serif;text-align:center}' +
    '#kn-rad .kr-car{width:18px;height:18px;border-radius:50%;background:#fff;border:5px solid #2e8b57;box-shadow:0 0 0 4px rgba(46,139,87,.35)}' +
    '#kn-rad .kr-x{position:absolute;top:10px;right:10px;width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:#f8f4f4;font-size:24px;line-height:1;cursor:pointer}' +
    '#kn-rad .kr-x:hover{background:rgba(255,255,255,.1)}' +
    '#kn-rad .kr-b{display:flex;flex-wrap:wrap;gap:8px}' +
    '#kn-rad .kr-b a,#kn-rad .kr-b button{flex:1 1 120px;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px 12px;border-radius:5px;font:600 16px/1.2 "Cormorant Garamond",Georgia,serif;text-decoration:none;cursor:pointer;border:1px solid #c28d41}' +
    '#kn-rad .kr-nav{background:#2e8b57;border-color:#2e8b57!important;color:#fff}' +
    '#kn-rad .kr-call{background:transparent;color:#facb8d}' +
    '#kn-rad .kr-ok{background:#c28d41;color:#2a1712}' +
    '#kn-rad-pill{position:fixed;left:14px;bottom:14px;z-index:2147482900;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 14px;border:1px solid #c28d41;border-radius:999px;background:#2a1712;color:#facb8d;font:600 15px/1 "Cormorant Garamond",Georgia,serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35)}' +
    '@media (max-width:900px){#kn-rad-pill{bottom:86px}}' +
    '@keyframes knf{from{opacity:0}to{opacity:1}}';

  // Pravi raspored ulica (OpenStreetMap). Ruta: Futoška -> Mikole Kočiša -> Drinska -> Knin.
  var RUTA = [[45.24919,19.81947],[45.25019,19.81951],[45.25113,19.81954],[45.25234,19.81953],[45.25357,19.81953],[45.25372,19.81961],[45.25372,19.82050],[45.25384,19.82071],[45.25403,19.82071],[45.25406,19.82092]];
  var ZATVORENO = [[45.25405,19.82120],[45.25405,19.82157],[45.25406,19.82288],[45.25407,19.82408],[45.25408,19.82427]];
  var KNIN = [45.25431,19.82097], PARKING = [45.25392,19.82135], X = [45.25407,19.82400];

  var bg = null, pill = null, map = null, raf = 0, lfLoad = null;

  function loadLeaflet() {
    if (window.L) return Promise.resolve();
    if (lfLoad) return lfLoad;
    lfLoad = new Promise(function (res, rej) {
      var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '/vendor/leaflet/leaflet.css'; document.head.appendChild(c);
      var s = document.createElement('script'); s.src = '/vendor/leaflet/leaflet.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
    return lfLoad;
  }

  function buildMap() {
    var box = bg && bg.querySelector('.kr-map');
    if (!box || !window.L || map) return;
    var t = T[lang()];
    box.innerHTML = '';
    map = L.map(box, { zoomSnap: 0.25, scrollWheelZoom: false, zoomControl: true, attributionControl: true, tap: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
    map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    L.polyline(ZATVORENO, { color: '#c0392b', weight: 7, dashArray: '10 8', opacity: .95 }).addTo(map);
    L.marker(X, { interactive: false, icon: L.divIcon({ className: '', html: '<div class="kr-x-ico">✕</div>', iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(map)
      .bindTooltip('Hajduk Veljkova – ' + t.closed, { permanent: true, direction: 'bottom', className: 'kr-tt kr-red', offset: [-30, 14] });
    L.polyline(RUTA, { color: '#ffffff', weight: 10, opacity: .9 }).addTo(map);
    L.polyline(RUTA, { color: '#2e8b57', weight: 6, opacity: 1 }).addTo(map);
    L.marker(RUTA[1], { interactive: false, opacity: 0 }).addTo(map)
      .bindTooltip('Mikole Kočiša', { permanent: true, direction: 'left', className: 'kr-tt kr-green', offset: [-8, 0] });
    L.marker(RUTA[0], { interactive: false, opacity: 0 }).addTo(map)
      .bindTooltip('Futoška', { permanent: true, direction: 'bottom', className: 'kr-tt', offset: [0, 8] });
    L.marker(KNIN, { icon: L.divIcon({ className: '', html: '<div class="kr-pin">KNIN</div>', iconSize: [54, 26], iconAnchor: [27, 30] }) }).addTo(map);
    L.marker(PARKING, { interactive: false, icon: L.divIcon({ className: '', html: '<div class="kr-p">P</div>', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(map);
    var car = L.marker(RUTA[0], { interactive: false, icon: L.divIcon({ className: '', html: '<div class="kr-car"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(map);
    map.fitBounds(L.latLngBounds(RUTA.concat(ZATVORENO, [KNIN])), { paddingTopLeft: [30, 48], paddingBottomRight: [30, 24] });
    simulate(car);
  }

  // Simulacija vožnje: tačka ide po zelenoj ruti, pa kreće ispočetka.
  function simulate(car) {
    var d = [0];
    for (var i = 1; i < RUTA.length; i++) {
      var a = RUTA[i - 1], b = RUTA[i];
      d.push(d[i - 1] + Math.hypot(b[0] - a[0], (b[1] - a[1]) * 0.705));
    }
    var total = d[d.length - 1], DUR = 5500, PAUSE = 1200, t0 = performance.now();
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { car.setLatLng(RUTA[RUTA.length - 1]); return; }
    function step(now) {
      if (!map) return;
      var k = ((now - t0) % (DUR + PAUSE)) / DUR; if (k > 1) k = 1;
      k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      var s = k * total, i = 1;
      while (i < d.length - 1 && d[i] < s) i++;
      var a = RUTA[i - 1], b = RUTA[i], f = (s - d[i - 1]) / ((d[i] - d[i - 1]) || 1);
      car.setLatLng([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }

  function render() {
    var t = T[lang()];
    if (bg) {
      bg.querySelector('.kr-x').setAttribute('aria-label', t.close);
      bg.querySelector('#kn-rad-t').textContent = '🚧 ' + t.title;
      bg.querySelector('.kr-txt').innerHTML = t.txt;
      bg.querySelector('.kr-leg').innerHTML = '<span><i class="g"></i>' + t.route + '</span><span><i class="r"></i>Hajduk Veljkova – ' + t.shut + '</span>';
      bg.querySelector('.kr-nav').textContent = t.nav;
      bg.querySelector('.kr-call').textContent = t.call;
      bg.querySelector('.kr-ok').textContent = t.ok;
      var tt = map && map.getPane('tooltipPane').querySelector('.kr-red');
      if (tt) tt.textContent = 'Hajduk Veljkova – ' + t.closed;
      var fb = bg.querySelector('.kr-map svg');
      if (fb) fb.outerHTML = mapa(t);
    }
    if (pill) pill.textContent = '🚧 ' + t.pill;
  }

  function open() {
    if (bg) return;
    if (pill) { pill.remove(); pill = null; }
    var t = T[lang()];
    bg = document.createElement('div');
    bg.id = 'kn-rad-bg';
    bg.innerHTML = '<div id="kn-rad" role="dialog" aria-modal="true" aria-labelledby="kn-rad-t">' +
      '<button type="button" class="kr-x">×</button><h2 id="kn-rad-t"></h2><p class="kr-txt"></p>' +
      '<div class="kr-map">' + mapa(t) + '</div><div class="kr-leg"></div>' +
      '<div class="kr-b"><a class="kr-nav" href="' + NAV + '" target="_blank" rel="noopener"></a>' +
      '<a class="kr-call" href="tel:+381216451131"></a><button type="button" class="kr-ok"></button></div></div>';
    bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
    document.body.appendChild(bg);
    bg.querySelector('.kr-x').onclick = close;
    bg.querySelector('.kr-ok').onclick = close;
    render();
    bg.querySelector('.kr-ok').focus({ preventScroll: true });
    loadLeaflet().then(buildMap, function () {}); // ako se mapa ne učita, ostaje skica
  }

  function close() {
    mark();
    if (raf) cancelAnimationFrame(raf);
    if (map) { map.remove(); map = null; }
    if (bg) { bg.remove(); bg = null; }
    showPill();
  }

  function showPill() {
    if (pill) return;
    pill = document.createElement('button');
    pill.type = 'button';
    pill.id = 'kn-rad-pill';
    pill.onclick = open;
    document.body.appendChild(pill);
    render();
  }

  function init() {
    var s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bg) close(); });
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    if (seen()) showPill();
    else if (document.readyState === 'complete') setTimeout(open, 1500);
    else window.addEventListener('load', function () { setTimeout(open, 1500); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
