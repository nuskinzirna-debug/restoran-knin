// Kolačići (cookie banner) + Google Analytics 4.
// GA se učitava TEK kad posetilac klikne „Prihvatam“. Bez pristanka nema nijednog kolačića.
// Izbor se pamti u localStorage ('knin-kolacici' = 'da' | 'ne').
// Ponovno otvaranje banera: link na „#kolacici“ ili window.kninKolacici().
(function () {
  var GA_ID = 'G-NPKMWZTG8W'; // <- ovde upisati pravi Measurement ID iz Google Analytics
  if (!/^G-[A-Z0-9]{6,}$/.test(GA_ID) || GA_ID === 'G-XXXXXXXXXX') return;

  var KEY = 'knin-kolacici';
  var T = {
    sr: { txt: 'Koristimo kolačiće (Google Analytics) da bismo videli koliko ljudi poseti sajt. Bez Vašeg pristanka ništa ne merimo.', da: 'Prihvatam', ne: 'Odbijam' },
    en: { txt: 'We use cookies (Google Analytics) to see how many people visit our site. Nothing is measured without your consent.', da: 'Accept', ne: 'Decline' },
    ru: { txt: 'Мы используем файлы cookie (Google Analytics), чтобы видеть, сколько людей посещает сайт. Без вашего согласия ничего не измеряется.', da: 'Принять', ne: 'Отклонить' }
  };

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var loaded = false;
  function loadGA() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    menuPageView();
  }

  // Briše GA kolačiće ako posetilac kasnije odbije.
  function clearGA() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) {
        var host = location.hostname.replace(/^www\./, '');
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
          document.cookie = n + '=; Max-Age=0; path=/' + d;
        });
      }
    });
  }

  var box = null;
  function lang() {
    var l = (document.documentElement.lang || 'sr').slice(0, 2);
    return T[l] ? l : 'sr';
  }
  function fill() {
    if (!box) return;
    var t = T[lang()];
    box.querySelector('p').textContent = t.txt;
    box.querySelector('[data-da]').textContent = t.da;
    box.querySelector('[data-ne]').textContent = t.ne;
  }

  function show() {
    if (box) return;
    var css = document.createElement('style');
    css.textContent =
      '#kn-kol{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:560px;margin:0 auto;' +
      'background:#1f1b1a;color:#f8f4f4;border:1px solid #605d5d;border-radius:6px;padding:18px 20px;' +
      'box-shadow:0 10px 30px rgba(0,0,0,.35);font:15px/1.5 "Lora",Georgia,serif}' +
      '#kn-kol p{margin:0 0 14px}' +
      '#kn-kol .b{display:flex;gap:10px;flex-wrap:wrap}' +
      '#kn-kol button{flex:1 1 140px;min-height:44px;padding:10px 18px;border-radius:4px;cursor:pointer;' +
      'font:600 18px/1 "Cormorant Garamond",Georgia,serif}' +
      '#kn-kol [data-da]{background:#e1ad66;color:#201f1d;border:1px solid #e1ad66}' +
      '#kn-kol [data-ne]{background:transparent;color:#f8f4f4;border:1px solid #bab6b6}' +
      '#kn-kol button:hover{filter:brightness(1.08)}' +
      '#kn-kol button:focus-visible{outline:2px solid #facb8d;outline-offset:3px}';
    document.head.appendChild(css);

    box = document.createElement('div');
    box.id = 'kn-kol';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');
    box.setAttribute('aria-label', 'Kolačići');
    box.innerHTML = '<p></p><div class="b"><button type="button" data-da></button><button type="button" data-ne></button></div>';
    fill();
    box.querySelector('[data-da]').onclick = function () { set('da'); hide(); loadGA(); };
    box.querySelector('[data-ne]').onclick = function () { set('ne'); hide(); clearGA(); };
    document.body.appendChild(box);
  }
  function hide() { if (box) { box.remove(); box = null; } }

  // Kad posetilac promeni jezik sajta, menja se i tekst banera.
  new MutationObserver(fill).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  window.kninKolacici = show;
  addEventListener('hashchange', function () { if (location.hash === '#kolacici') show(); });

  // GA4 konverzioni događaji (šalju se SAMO ako je posetilac prihvatio kolačiće).
  // Ovo meri KLIK (nameru), ne potvrđen poziv, rezervaciju ili porudžbinu.
  function track(name, params) {
    if (!loaded || typeof window.gtag !== 'function') return;
    params = params || {};
    params.page_path = location.pathname;
    window.gtag('event', name, params);
  }
  function where(el) {
    var z = el.closest('header,footer,nav,[data-sticky],.cta,.price,.faq,main');
    return z ? (z.getAttribute('data-sticky') !== null ? 'sticky' : (z.className && typeof z.className === 'string' ? z.className.split(' ')[0] : '') || z.tagName.toLowerCase()) : 'page';
  }
  if (!window.__kninEvents) {
    window.__kninEvents = true;
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var h = a.getAttribute('href') || '';
      var loc = where(a);
      if (/^tel:/i.test(h)) {
        var num = h.replace(/^tel:/i, '');
        track('click_to_call', { phone_number: num, phone_line: /63536112/.test(num) ? 'mobilni_viber_whatsapp' : 'fiksni', link_location: loc });
      } else if (/google\.[^/]+\/maps/i.test(h) && /dir\/|search\/|destination=|query=/i.test(h)) {
        track('directions_click', { link_location: loc });
      } else if (/\.pdf(\?|#|$)/i.test(h) && /jelovnik/i.test(h)) {
        track('menu_view', { menu_format: 'pdf', link_location: loc });
      } else if (/instagram\.com|facebook\.com|tiktok\.com/i.test(h)) {
        track('social_media_click', { social_network: (h.match(/instagram|facebook|tiktok/i) || [''])[0].toLowerCase(), link_location: loc });
      } else if (/^mailto:/i.test(h)) {
        track('email_click', { link_location: loc });
      } else if (/viber:|wa\.me|whatsapp/i.test(h)) {
        track('click_to_message', { link_location: loc });
      }
    }, true);
  }
  function menuPageView() {
    if (/^\/jelovnik\/?$/.test(location.pathname)) track('menu_view', { menu_format: 'html' });
  }

  function init() {
    var c = get();
    if (c === 'da') loadGA();
    else if (c !== 'ne' || location.hash === '#kolacici') show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
