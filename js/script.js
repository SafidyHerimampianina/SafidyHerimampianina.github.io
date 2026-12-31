/**
 * Logique du portfolio — JavaScript natif, sans module ni build.
 * Le contenu se modifie dans js/data.js (chargé avant ce fichier).
 */
'use strict';

/* ════════════════════ utils ════════════════════ */
const Utils = (() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /** Échappe une chaîne avant insertion dans du HTML. */
  function esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;opacity:0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    }
  }

  /** Garde le focus clavier dans `container` ; renvoie une fonction de nettoyage. */
  function trapFocus(container) {
    const previous = document.activeElement;
    const selector =
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const onKey = (e) => {
      if (e.key !== 'Tab') return;
      const items = $$(selector, container).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    container.addEventListener('keydown', onKey);
    return () => {
      container.removeEventListener('keydown', onKey);
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }

  /** Icônes d'interface (tracés style Lucide, 24×24, trait). */
  const paths = {
    server:
      '<rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><path d="M6 7h.01M6 17h.01"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L22 7H5.1"/>',
    rocket:
      '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="m12 15-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    cloud: '<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.78A7 7 0 1 0 4 15.9"/><path d="M4 16a3 3 0 0 0 3 3h10.5"/>',
    arrowRight: '<path d="M5 12h14M13 5l7 7-7 7"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    phone:
      '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20M12 2a15.3 15.3 0 0 0 0 20"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    cap: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    waves: '<path d="M2 7c2 0 2 2 5 2s3-2 5-2 2 2 5 2 3-2 5-2M2 13c2 0 2 2 5 2s3-2 5-2 2 2 5 2 3-2 5-2M2 19c2 0 2 2 5 2s3-2 5-2 2 2 5 2 3-2 5-2"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    command: '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    linkedin:
      '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
    github:
      '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  };

  function icon(name, size = 20, extra = '') {
    return `<svg class="icon ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name] ?? ''}</svg>`;
  }

  return { $, $$, esc, reducedMotion, finePointer, copyText, trapFocus, icon };
})();

/* ════════════════════ i18n ════════════════════ */
const I18n = (() => {
  const strings = UI_STRINGS;

  const STORAGE_KEY = 'lang';
  const listeners = new Set();

  function readStored() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === 'en' || v === 'fr' ? v : null;
    } catch {
      return null;
    }
  }

  /** Langue du fichier chargé : index.html (fr) ou en.html (en), d'après son attribut lang. */
  const PAGE_LANG = document.documentElement.lang === 'en' ? 'en' : 'fr';
  // La page anglaise s'affiche toujours en anglais ; l'accueil reprend la langue choisie lors d'une visite précédente.
  let current = PAGE_LANG === 'en' ? 'en' : (readStored() ?? 'fr');

  const getLang = () => current;

  /** Traduit une clé d'interface. */
  function t(key) {
    return strings[current][key] ?? strings.fr[key] ?? key;
  }

  /** Résout un texte de données { fr, en } (les chaînes simples passent telles quelles). */
  function l(value) {
    if (value == null) return '';
    if (typeof value === 'string' || Array.isArray(value)) return value;
    return value[current] ?? value.fr;
  }

  function onLangChange(fn) {
    listeners.add(fn);
  }

  function applyStaticTranslations(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });
    document.documentElement.lang = current;
    document.title = t('meta.title');
    const setMeta = (selector, value) => document.querySelector(selector)?.setAttribute('content', value);
    setMeta('meta[name="description"]', t('meta.description'));
    setMeta('meta[property="og:title"]', t('meta.title'));
    setMeta('meta[name="twitter:title"]', t('meta.title'));
    setMeta('meta[property="og:locale"]', current === 'fr' ? 'fr_FR' : 'en_US');
    setMeta('meta[property="og:locale:alternate"]', current === 'fr' ? 'en_US' : 'fr_FR');
    setMeta('meta[property="og:url"]', pageURL(current));
  }

  /** URL publique de l'accueil d'une langue : la racine en français, en.html en anglais. */
  const pageURL = (lang) => profile.website + seo.home[lang];

  /** Garde l'URL de la barre d'adresse alignée sur la langue affichée (pour les liens partagés). */
  function syncURL() {
    try {
      const url = new URL(location.href);
      // ?lang= seulement quand la langue affichée n'est pas celle du fichier (index.html?lang=en, en.html?lang=fr).
      if (current === PAGE_LANG) url.searchParams.delete('lang');
      else url.searchParams.set('lang', current);
      history.replaceState(history.state, '', url);
    } catch {
      /* history indisponible */
    }
  }

  function setLang(lang) {
    if (lang === current || !strings[lang]) return;
    current = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* stockage indisponible */
    }
    applyStaticTranslations();
    syncURL();
    listeners.forEach((fn) => fn(lang));
  }

  const toggleLang = () => setLang(current === 'fr' ? 'en' : 'fr');

  return { getLang, t, l, onLangChange, applyStaticTranslations, setLang, toggleLang };
})();

/* ════════════════════ scroll ════════════════════ */
const Scroll = (() => {
  const { finePointer, reducedMotion } = Utils;
  const LENIS_SRC = 'https://unpkg.com/lenis@1.3.26/dist/lenis.min.js';

  let lenis = null;

  /** Défilement fluide avec Lenis (chargé depuis le CDN), sauf si l'utilisateur réduit les animations. */
  /** Défilement fluide (souris uniquement) : Lenis est chargé après coup pour ne pas retarder l'affichage. */
  function initSmoothScroll() {
    if (reducedMotion() || !finePointer()) return;
    const script = document.createElement('script');
    script.src = LENIS_SRC;
    script.async = true;
    script.onload = startLenis;
    document.head.append(script);
  }

  function startLenis() {
    if (typeof window.Lenis !== 'function') return;
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    if (locks > 0) lenis.stop();
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  function scrollToId(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const offset = id === 'home' ? 0 : -64;
    if (lenis) {
      lenis.scrollTo(target, { offset });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
    // Déplace le focus pour les utilisateurs clavier / lecteurs d'écran, sans sauter.
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    history.replaceState(null, '', id === 'home' ? location.pathname + location.search : `#${id}`);
  }

  let locks = 0;
  /** Bloque le défilement de la page (modale, menu mobile, palette). */
  function lockScroll(lock) {
    locks = Math.max(0, locks + (lock ? 1 : -1));
    const locked = locks > 0;
    document.documentElement.style.overflow = locked ? 'hidden' : '';
    if (lenis) locked ? lenis.stop() : lenis.start();
  }

  return { initSmoothScroll, scrollToId, lockScroll };
})();

/* ════════════════════ effects ════════════════════ */
const Effects = (() => {
  const { $, $$, reducedMotion } = Utils;

  /* ---------- Révélations au scroll ---------- */
  let revealObserver;
  function initReveal() {
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      $$('.reveal').forEach((el) => el.classList.add('is-visible'));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-visible');
          revealObserver.unobserve(e.target);
        }),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );
    $$('.reveal:not(.is-visible)').forEach((el) => revealObserver.observe(el));
    observeOnce($('#process-steps'), (el) => el.classList.add('is-visible'));
    observeOnce($('#pipeline'), (el) => el.classList.add('is-visible'));
  }

  /** Exécute `fn` une seule fois quand l'élément devient visible. */
  function observeOnce(el, fn, threshold = 0.3) {
    if (!el) return;
    if (reducedMotion() || !('IntersectionObserver' in window)) return fn(el);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          fn(el);
        }
      },
      { threshold },
    );
    io.observe(el);
  }

  /* ---------- Compteurs ---------- */
  let countersDone = false;
  function initCounters() {
    const els = $$('[data-count]');
    if (countersDone || reducedMotion()) {
      els.forEach((el) => (el.textContent = el.dataset.count));
      countersDone = true;
      return;
    }
    observeOnce($('#stats'), () => {
      countersDone = true;
      $$('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count);
        const start = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - start) / 1600);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, 0.5);
  }

  /* ---------- Barres de niveau ---------- */
  function initLevels() {
    observeOnce($('#levels'), (el) => el.classList.add('is-visible'));
  }

  /* ---------- En-tête fixe et bouton « haut de page » ---------- */
  function initScrollEffects() {
    const nav = $('#nav');
    const top = $('#to-top');
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      nav.classList.toggle('is-scrolled', y > 220);
      top.classList.toggle('is-on', y > 400);
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true },
    );
    update();
  }

  return { initReveal, initCounters, initLevels, initScrollEffects };
})();

/* ════════════════════ render ════════════════════ */
const Render = (() => {
  const { l, t } = I18n;
  const { $, esc, icon } = Utils;

  /** Sections de la navigation, dans l'ordre de la page. */
  const NAV = ['home', 'about', 'education', 'experience', 'expertise', 'work', 'contact'];

  const state = { skillFilter: 'all', projectFilter: 'all', expanded: false };

  // Logos embarqués (js/icons.js) : une seule feuille de style, aucune requête réseau par logo.
  if (typeof ICON_PATHS === 'object') {
    const style = document.createElement('style');
    style.textContent = Object.entries(ICON_PATHS)
      .map(([slug, d]) => {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
        return `.logo[data-i="${slug}"]{--logo:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`;
      })
      .join('');
    document.head.append(style);
  }
  const logo = (slug) => {
    if (!slug) return '<span class="logo logo--none" aria-hidden="true"></span>';
    if (typeof ICON_PATHS === 'object' && ICON_PATHS[slug]) return `<span class="logo" data-i="${esc(slug)}" aria-hidden="true"></span>`;
    return `<span class="logo" style="--logo:url('${ICON_CDN}${esc(slug)}.svg')" aria-hidden="true"></span>`;
  };

  const tags = (items) => items.map((s) => `<li class="tag">${esc(l(s))}</li>`).join('');
  const bullets = (items) => items.map((s) => `<li>${esc(s)}</li>`).join('');
  /** Lien vers une page de service, avec son titre : un intitulé précis aide le lecteur et Google. */
  const serviceLink = (id) => {
    const s = services.find((x) => x.id === id);
    return `<a class="service__link" href="${esc(`${seo.services}/${l(s.slug)}/`)}">${esc(l(s.title))}</a>`;
  };
  /** Page statique d'une étude de cas (générée par tools/prerender.mjs), relative à la racine du site. */
  const projectHref = (p) => `${seo.projects[I18n.getLang()]}/${p.id}/`;

  /* ---------- Navigation ---------- */
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  function socialLinks() {
    const links = [
      ...profile.socials.filter((x) => x.href).map((x) => ({ icon: x.label.toLowerCase(), label: x.label, href: x.href, external: true })),
      { icon: 'mail', label: t('contact.email'), href: `mailto:${profile.email}` },
      { icon: 'phone', label: t('contact.phone'), href: `tel:${profile.phone.replace(/\s/g, '')}` },
    ];
    return links
      .map(
        (x) =>
          `<li><a href="${esc(x.href)}" aria-label="${esc(x.label)}"${x.external ? ' target="_blank" rel="me noopener noreferrer"' : ''}>${icon(x.icon, 20)}</a></li>`,
      )
      .join('');
  }

  function renderNav() {
    $('#nav-socials').innerHTML = socialLinks();
    $('#footer-socials').innerHTML = socialLinks();
    $('#to-top').innerHTML = icon('up', 20);
    $('#cta-icon').innerHTML = icon('send', 64);
    $('#menu-links').innerHTML =
      NAV.map((id) => `<li><a href="#${id}" data-scroll="${id}" data-nav="${id}">${esc(cap(t(`nav.${id}`)))}</a></li>`).join('') +
      `<li><a href="${esc(l(profile.cv))}" download>${esc(t('nav.cv'))}</a></li>`;
  }

  /* ---------- Accueil ---------- */
  function renderHero() {
    $('#hero-line').textContent = l(profile.heroLine).replaceAll(' · ', '\u00a0· '); // le point reste en fin de ligne
    $('#clients').innerHTML = clients.map((c) => `<li>${esc(c)}</li>`).join('');
  }

  /** Années d'usage et références d'un point fort, déduites des expériences et des projets. */
  function strengthEvidence(strength) {
    const uses = (stack = []) => stack.some((x) => strength.match.includes(x));
    const firstYear = (text) => Number(String(text).match(/\d{4}/)?.[0]);
    const sources = [
      ...experiences.filter((e) => uses(e.stack)).map((e) => ({ name: e.company, year: firstYear(l(e.period)) })),
      ...projects.filter((p) => uses(p.stack)).map((p) => ({ name: p.client, year: firstYear(l(p.year)) })),
    ];
    const since = Math.min(...sources.map((x) => x.year).filter(Boolean));
    return { since, years: new Date().getFullYear() - since, refs: [...new Set(sources.map((x) => x.name))] };
  }

  /* ---------- À propos, compétences, services ---------- */
  const INTEREST_ICONS = ['music', 'waves', 'mic'];

  function renderExpertise() {
    $('#expertise-cards').innerHTML = expertise
      .map(
        (e, i) => `
        <article class="service${i === 1 ? ' service--main' : ''} reveal" data-anim="${i === 1 ? 'down' : 'up'}">
          <p class="service__num" aria-hidden="true">0${i + 1}.</p>
          <h3 class="service__title">${esc(l(e.title))}</h3>
          <p class="service__sub">${esc(l(e.subtitle))}</p>
          <p class="service__text">${esc(l(e.text))}</p>
          <ul class="tags">${tags(e.tech)}</ul>
          ${serviceLink(e.service)}
        </article>`,
      )
      .join('');
    $('#services-team').innerHTML = `${esc(t('expertise.team'))} ${serviceLink('java')}`;

    renderDelivery();

    $('#about-text').textContent = l(profile.about);
    $('#about-heading').textContent = l(profile.tagline);
    const row = (key, value) => `<div><dt>${esc(t(key))}${I18n.getLang() === 'fr' ? ' ' : ''}:</dt> <dd>${value}</dd></div>`;
    $('#about-meta').innerHTML =
      row('contact.name', esc(profile.fullName)) +
      row('contact.location', esc(l(profile.location))) +
      row('contact.timezone', esc(profile.timezone.split(' · ')[0])) +
      row('contact.phone', `<a href="tel:${profile.phone.replace(/\s/g, '')}">${esc(profile.phone)}</a>`) +
      row('contact.email', `<a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>`) +
      row('about.languages', profile.languages.map((x) => `${esc(l(x.name))} (${esc(l(x.level).toLowerCase())})`).join(', '));
    $('#about-cv').setAttribute('href', l(profile.cv));
    $('#interests').innerHTML = profile.interests
      .map((x, i) => `<li class="reveal" data-anim="${i % 2 ? 'down' : 'up'}"><span>${icon(INTEREST_ICONS[i] ?? 'music', 34)}</span>${esc(l(x))}</li>`)
      .join('');

    $('#stats').innerHTML = stats
      .map(
        (s) => `
        <li>
          <p class="stats__value"><span class="sr-only">${s.value}${esc(l(s.suffix))}</span><span aria-hidden="true"><span data-count="${s.value}">0</span>${esc(l(s.suffix))}</span></p>
          <p class="stats__label">${esc(l(s.label))}</p>
        </li>`,
      )
      .join('');

    renderSkillFilters();
    renderSkills();

    // La barre représente les années de pratique, déduites des expériences : pas de pourcentage inventé.
    const levels = strengths.map((s) => ({ s, ...strengthEvidence(s) }));
    const scale = Math.max(...levels.map((x) => x.years)) + 1;
    $('#levels').innerHTML = levels
      .map(({ s, since, years, refs }) => {
        const shown = refs.slice(0, 3).join(', ') + (refs.length > 3 ? ` +${refs.length - 3}` : '');
        return `
        <li class="bar" style="--w:${Math.round((years / scale) * 100)}%">
          <h3 class="bar__name">${esc(l(s.name))}</h3>
          <div class="bar__track"><span class="bar__fill"><span class="bar__years">${years} ${esc(t('expertise.years'))}</span></span></div>
          <p class="bar__text">${esc(l(s.text))}</p>
          <p class="bar__refs">${esc(t('expertise.since'))} ${since} · ${esc(shown)}</p>
        </li>`;
      })
      .join('');
  }

  function renderSkillFilters() {
    const total = skillCategories.reduce((n, c) => n + c.skills.length, 0);
    const btn = (id, label, count) =>
      `<button type="button" data-skill-filter="${id}" aria-pressed="${state.skillFilter === id}">${esc(label)}<sup>${count}</sup></button>`;
    $('#skill-filters').innerHTML =
      btn('all', t('expertise.all'), total) + skillCategories.map((c) => btn(c.id, l(c.label), c.skills.length)).join('');
  }

  function renderSkills() {
    const list = skillCategories
      .filter((c) => state.skillFilter === 'all' || c.id === state.skillFilter)
      .flatMap((c) => c.skills);
    $('#skills-grid').innerHTML = list
      .map((s, i) => {
        const name = l(s.name);
        return `<li class="chip" style="--i:${i}" title="${esc(name)}">${logo(s.icon)}<span>${esc(name)}</span></li>`;
      })
      .join('');
  }

  function setSkillFilter(id) {
    state.skillFilter = id;
    renderSkillFilters();
    renderSkills();
  }

  /* ---------- Réalisations ---------- */
  /** Visuel d'un projet : sa capture ou, à défaut, une vignette avec les noms de domaine. */
  function mockHTML(p) {
    if (p.image) return `<div class="shot${p.photo ? ' shot--photo' : ''}"><img src="${esc(p.image)}" alt="${esc(l(p.photo?.alt ?? p.title))}" loading="lazy" decoding="async" /></div>`;
    return `<div class="shot shot--text">${icon('cart', 40)}${(p.cover?.labels ?? [l(p.title)]).map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
  }

  /** Mention sous une image qui n'est pas une capture : maquette, ou photo d'illustration (avec son auteur). */
  function imageNote(p, className, credit) {
    if (p.photo) {
      const by = credit ? ` · <a href="${esc(p.photo.url)}" target="_blank" rel="noopener">${esc(p.photo.author)} / Unsplash</a>` : '';
      return `<p class="${className}">${esc(t('work.photo'))}${by}</p>`;
    }
    return p.mockup ? `<p class="${className}">${esc(t('work.mockup'))}</p>` : '';
  }

  function renderProjectFilters() {
    const count = (id) => projects.filter((p) => id === 'all' || p.category === id).length;
    const btn = (id, label) =>
      `<button type="button" data-project-filter="${id}" aria-pressed="${state.projectFilter === id}">${esc(label)}<sup>${String(count(id)).padStart(2, '0')}</sup></button>`;
    $('#project-filters').setAttribute('aria-label', t('work.filterBy'));
    $('#project-filters').innerHTML =
      [btn('all', t('work.all')), ...projectFilters.map((f) => btn(f.id, l(f.label)))].join('');
  }

  const FIRST_PROJECTS = 6; // les suivants apparaissent avec « Voir plus »

  function renderProjects() {
    const categoryLabel = (id) => l(projectFilters.find((f) => f.id === id)?.label ?? '');
    const list = projects.filter((p) => state.projectFilter === 'all' || p.category === state.projectFilter);
    const limit = state.expanded ? Infinity : FIRST_PROJECTS;
    $('#projects').innerHTML = list
      .map(
        (p, i) => `
        <li class="project" style="--i:${i % FIRST_PROJECTS}"${i >= limit ? ' hidden' : ''}>
          ${mockHTML(p)}
          <div class="project__caption">
            <h3 class="project__title"><a href="${projectHref(p)}" data-project="${p.id}" aria-haspopup="dialog">${esc(l(p.title))}</a></h3>
            <p class="project__meta">${esc([categoryLabel(p.category), p.client].filter(Boolean).join(' · '))}</p>
            ${imageNote(p, 'project__mockup')}
          </div>
        </li>`,
      )
      .join('');
    $('#projects-more').hidden = list.length <= limit;
  }

  function showAllProjects() {
    state.expanded = true;
    renderProjects();
    $('#projects').children[FIRST_PROJECTS]?.querySelector('a').focus({ preventScroll: true });
  }

  /* ---------- Résultats : un projet à la fois, avec le « Résultat » de son étude de cas ---------- */
  let resultIndex = 0;
  function renderResults(index = resultIndex) {
    resultIndex = (index + projects.length) % projects.length;
    const p = projects[resultIndex];
    $('#results-stage').innerHTML = `
      <div class="result">
        <span class="result__photo">${mockHTML(p)}</span>
        <p class="result__client">${esc(p.client)}</p>
        <p class="result__text">${esc(l(p.result))}</p>
        <p><a class="result__link" href="${projectHref(p)}" data-project="${p.id}">${esc(t('work.view'))}<span class="sr-only"> : ${esc(l(p.title))}</span></a></p>
      </div>`;
    $('#results-dots').innerHTML = projects
      .map((x, i) => `<button type="button" data-result="${i}" aria-pressed="${i === resultIndex}" aria-label="${esc(l(x.title))}"></button>`)
      .join('');
  }
  const nextResult = () => renderResults(resultIndex + 1);

  function setProjectFilter(id) {
    state.projectFilter = id;
    renderProjectFilters();
    renderProjects();
  }

  /** Contenu de la modale « étude de cas ». */
  function caseStudyHTML(p) {
    const blocks = [
      ['work.context', `<p>${esc(l(p.context))}</p>`],
      ['work.problem', `<p>${esc(l(p.problem))}</p>`],
      ['work.solution', `<ul class="bullets">${bullets(l(p.solution))}</ul>`],
      ['work.stack', `<ul class="tags" style="margin:0">${tags(p.stack)}</ul>`],
      ['work.role', `<p>${esc(l(p.role))}</p>`],
      ['work.result', `<p class="case__result">${esc(l(p.result))}</p>`],
    ];
    const links = [
      p.demoUrl && `<a class="btn btn--primary" href="${esc(p.demoUrl)}" target="_blank" rel="noopener noreferrer">${esc(t('work.demo'))} ${icon('arrowUpRight', 16)}</a>`,
      p.codeUrl && `<a class="btn btn--ghost" href="${esc(p.codeUrl)}" target="_blank" rel="noopener noreferrer">${icon('github', 16)} ${esc(t('work.code'))}</a>`,
    ].filter(Boolean);
    return `
      <button type="button" class="modal__close" data-close aria-label="${esc(t('a11y.close'))}">${icon('x', 18)}</button>
      <div class="modal__cover${p.image ? ' modal__cover--photo' : ''}">${mockHTML(p)}</div>${imageNote(p, 'mockup-note', true)}
      <div class="modal__body">
        <p class="modal__meta">${esc([p.client, l(p.year)].filter(Boolean).join(' · '))}</p>
        <h2 class="modal__title" id="modal-title">${esc(l(p.title))}</h2>
        <p class="modal__summary">${esc(l(p.summary))}</p>
        <div class="case">
          ${blocks.map(([k, html], i) => `<section class="case__block" style="--i:${i}"><h3>${esc(t(k))}</h3><div>${html}</div></section>`).join('')}
        </div>
        ${links.length ? `<div class="modal__links">${links.join('')}</div>` : ''}
      </div>`;
  }

  /* ---------- Livraison continue (CI/CD) expliquée aux clients ---------- */
  function renderDelivery() {
    $('#delivery-intro').innerHTML = `
      <h2 class="title">${esc(l(delivery.title))}</h2>
      <p class="lead">${esc(l(delivery.text))}</p>`;
    $('#pipeline').innerHTML =
      delivery.steps
        .map(
          (s, i) => `
        <li class="pipeline__step${i === delivery.steps.length - 1 ? ' pipeline__step--live' : ''}" style="--i:${i}">
          <span class="pipeline__node">${icon(s.icon, 22)}</span>
          <h3 class="pipeline__title">${esc(l(s.title))}</h3>
          <p class="pipeline__text">${esc(l(s.text))}</p>
          ${s.tech ? `<p class="pipeline__tech">${esc(l(s.tech))}</p>` : ''}
        </li>`,
        )
        .join('');
    $('#delivery-benefits').innerHTML = delivery.benefits.map((b) => `<li>${icon('check', 16)}<span>${esc(l(b))}</span></li>`).join('');
  }

  /* ---------- Méthode ---------- */
  function renderProcess() {
    $('#process-steps').innerHTML = processSteps
      .map(
        (s, i) => `
        <li class="step reveal" data-anim="${['left', 'up', 'down', 'right'][i % 4]}">
          <span class="step__num" aria-hidden="true">${i + 1}</span>
          <h3 class="step__title">${esc(l(s.title))}</h3>
          <p class="step__text">${esc(l(s.text))}</p>
          <ul class="tags">${tags(s.tech)}</ul>
        </li>`,
      )
      .join('');
  }

  /* ---------- Frises : formation et expérience ---------- */
  function timeline(selector, headIcon, items) {
    $(selector).innerHTML =
      `<li class="timeline__start" aria-hidden="true">${icon(headIcon, 32)}</li>` +
      items
        .map(({ title, org, period, text, more }, i) => {
          const [a, b] = i % 2 ? ['right', 'left'] : ['left', 'right'];
          return `
        <li class="entry${i % 2 ? ' entry--flip' : ''}">
          <div class="entry__head reveal" data-anim="${a}">
            <h3 class="entry__title">${esc(title)}</h3>
            <p class="entry__meta"><strong>${esc(org)}</strong><span>${esc(period)}</span></p>
          </div>
          <span class="entry__dot" aria-hidden="true"></span>
          <div class="entry__text reveal" data-anim="${b}">
            ${text ? `<p>${esc(text)}</p>` : ''}
            ${more ?? ''}
          </div>
        </li>`;
        })
        .join('');
  }

  const details = (list, stack) =>
    `<details class="entry__more"><summary>${esc(t('experience.details'))}</summary><ul class="bullets">${bullets(list)}</ul><ul class="tags">${tags(stack)}</ul></details>`;

  function renderExperience() {
    const items = experiences.flatMap((e) => {
      const summary = e.summary ? l(e.summary) : '';
      const points = l(e.highlights);
      return [
        {
          title: l(e.role),
          org: `${e.company} · ${l(e.location)}`,
          period: l(e.periodDetail ?? '') || l(e.period),
          text: summary || points[0],
          more: details(summary ? points : points.slice(1), e.stack),
        },
        // Missions menées dans cette entreprise : une étape chacune.
        ...(e.missions ?? []).map((m) => ({
          title: l(m.title),
          org: `${t('experience.mission')} ${e.company}`,
          period: l(m.period),
          text: l(m.highlights)[0],
          more: details(l(m.highlights).slice(1), m.stack),
        })),
      ];
    });
    timeline('#experience-list', 'briefcase', items);
  }

  function renderEducation() {
    const items = education.map((e) => ({
      title: l(e.degree),
      org: `${e.school}${e.country ? ` · ${l(e.country)}` : ''}`,
      period: l(e.period) + (e.current ? ` (${t('education.current')})` : ''),
      text: e.highlight ? l(e.highlight.text) : l(e.details ?? ''),
      more: e.highlight ? `<ul class="tags">${tags(e.highlight.topics)}</ul>` : '',
    }));
    timeline('#education-list', 'cap', items);
  }

  /* ---------- Questions fréquentes ---------- */
  function renderFaq() {
    $('#faq-list').innerHTML = faq
      .map(
        (f) => `
        <details class="faq__item">
          <summary><h3 class="faq__question">${esc(l(f.q))}</h3>${icon('plus', 16)}</summary>
          <div class="faq__answer"><p>${esc(l(f.a))}</p></div>
        </details>`,
      )
      .join('');
  }

  /* ---------- Contact & pied de page ---------- */
  function renderContact() {
    // Email, téléphone et profils : valeur cliquable et bouton copier.
    const phoneHref = `tel:${profile.phone.replace(/\s/g, '')}`;
    const method = (iconName, label, value, href, external) => `
      <li class="method">
        <span class="method__icon">${icon(iconName, 22)}</span>
        <span class="method__label">${esc(label)}</span>
        <a class="method__value" href="${esc(href)}"${external ? ' target="_blank" rel="me noopener noreferrer"' : ''}>${esc(value)}</a>
        ${external ? '' : `<button type="button" class="copy-btn" data-copy="${esc(value)}" aria-label="${esc(t('a11y.copy'))} ${esc(label)}">${icon('copy', 15)}</button>`}
      </li>`;
    $('#contact-info').innerHTML = `
      <p class="contact__status"><span class="pulse" aria-hidden="true"></span>${esc(t('hero.available'))}. ${esc(t('contact.replyText'))}</p>
      <ul class="methods">
        ${method('mail', t('contact.email'), profile.email, `mailto:${profile.email}`)}
        ${method('phone', t('contact.phone'), profile.phone, phoneHref)}
        ${profile.socials.filter((s) => s.href).map((s) => method(s.label.toLowerCase(), s.label, t('contact.profile'), s.href, true)).join('')}
        <li class="method"><span class="method__icon">${icon('globe', 22)}</span><span class="method__label">${esc(t('contact.timezone'))}</span><span class="method__value">${esc(profile.timezone.split(' · ')[0])}</span><span class="method__hint">${esc(t('contact.timezoneHint'))}</span></li>
      </ul>`;

    $('#footer-copy').textContent = `© 2026 ${profile.firstName} ${profile.lastName}. ${t('footer.rights')}`;
  }

  /** (Re)construit tout le contenu dynamique — appelé au démarrage et à chaque changement de langue. */
  function renderAll() {
    renderNav();
    renderHero();
    renderExpertise();
    renderProjectFilters();
    renderProjects();
    renderResults();
    renderProcess();
    renderExperience();
    renderEducation();
    renderFaq();
    renderContact();
  }

  return { NAV, setSkillFilter, mockHTML, imageNote, setProjectFilter, showAllProjects, renderResults, nextResult, caseStudyHTML, renderAll };
})();

/* ════════════════════ modal ════════════════════ */
const Modal = (() => {
  const { caseStudyHTML } = Render;
  const { lockScroll } = Scroll;
  const { $, reducedMotion, trapFocus } = Utils;

  const modal = $('#modal');
  const dialog = $('#modal-dialog');
  let release = null;
  let closeTimer = null;
  let currentId = null;

  function openProject(id, origin) {
    const project = projects.find((p) => p.id === id);
    if (!project) return;
    clearTimeout(closeTimer);
    currentId = id;
    dialog.innerHTML = caseStudyHTML(project);

    // L'animation d'ouverture part de la carte cliquée.
    if (origin) {
      const r = origin.getBoundingClientRect();
      dialog.style.setProperty('--ox', `${((r.left + r.width / 2) / innerWidth) * 100}%`);
      dialog.style.setProperty('--oy', `${((r.top + r.height / 2) / innerHeight) * 100}%`);
    }
    const wasOpen = !modal.hidden;
    modal.hidden = false;
    modal.classList.remove('is-closing');
    dialog.scrollTop = 0;
    if (!wasOpen) {
      lockScroll(true);
      release = trapFocus(dialog);
    }
    $('.modal__close', dialog)?.focus();
  }

  function closeProject() {
    if (modal.hidden || modal.classList.contains('is-closing')) return;
    modal.classList.add('is-closing');
    currentId = null;
    closeTimer = setTimeout(
      () => {
        modal.hidden = true;
        modal.classList.remove('is-closing');
        lockScroll(false);
        release?.();
        release = null;
      },
      reducedMotion() ? 0 : 240,
    );
  }

  /** Re-rend la modale ouverte après un changement de langue. */
  function refreshProject() {
    if (currentId && !modal.hidden) {
      const p = projects.find((x) => x.id === currentId);
      if (p) dialog.innerHTML = caseStudyHTML(p);
    }
  }

  function initModal() {
    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) closeProject();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeProject();
    });
  }

  return { openProject, closeProject, refreshProject, initModal };
})();

/* ════════════════════ palette ════════════════════ */
const Palette = (() => {
  const { l, t, toggleLang } = I18n;
  const { NAV } = Render;
  const { lockScroll, scrollToId } = Scroll;
  const { $, copyText, esc, icon, reducedMotion, trapFocus } = Utils;

  const palette = $('#palette');
  const input = $('#palette-input');
  const list = $('#palette-list');
  const toast = $('#palette-toast');
  let selected = 0;
  let filtered = [];
  let release = null;
  let closeTimer = null;

  function commands() {
    return [
      ...NAV.map((id) => ({
        id: `go-${id}`,
        group: 'nav',
        label: `${t('palette.goto')} : ${t(`nav.${id}`)}`,
        keywords: id,
        icon: 'arrowRight',
        run: () => scrollToId(id),
      })),
      {
        id: 'lang',
        group: 'actions',
        label: t('palette.lang'),
        keywords: 'langue language english français fr en',
        icon: 'globe',
        run: toggleLang,
      },
      {
        id: 'cv',
        group: 'actions',
        label: t('palette.cv'),
        keywords: 'cv resume pdf télécharger download',
        icon: 'download',
        run: () => {
          const a = document.createElement('a');
          a.href = l(profile.cv);
          a.download = a.href.split('/').pop();
          a.click();
        },
      },
      {
        id: 'email',
        group: 'actions',
        label: t('palette.email'),
        keywords: `email mail copier copy ${profile.email}`,
        icon: 'copy',
        keepOpen: true,
        run: async () => {
          if (await copyText(profile.email)) {
            toast.textContent = t('palette.copied');
            setTimeout(close, 900);
          }
        },
      },
    ];
  }

  function render() {
    const q = input.value.trim().toLowerCase();
    filtered = commands().filter((c) => !q || `${c.label} ${c.keywords}`.toLowerCase().includes(q));
    selected = Math.min(selected, Math.max(0, filtered.length - 1));
    if (!filtered.length) {
      list.innerHTML = `<li class="palette__empty">${esc(t('palette.empty'))}</li>`;
      input.removeAttribute('aria-activedescendant');
      return;
    }
    let html = '';
    ['nav', 'actions'].forEach((group) => {
      const items = filtered.filter((c) => c.group === group);
      if (!items.length) return;
      html += `<li class="palette__group" role="presentation">${esc(t(group === 'nav' ? 'palette.nav' : 'palette.actions'))}</li>`;
      items.forEach((c) => {
        const i = filtered.indexOf(c);
        html += `<li class="palette__item" role="option" id="cmd-${c.id}" data-index="${i}" aria-selected="${i === selected}">${icon(c.icon, 16)}<span>${esc(c.label)}</span></li>`;
      });
    });
    list.innerHTML = html;
    input.setAttribute('aria-activedescendant', `cmd-${filtered[selected].id}`);
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }

  async function execute(cmd) {
    if (!cmd) return;
    if (!cmd.keepOpen) close();
    await cmd.run();
  }

  function open() {
    clearTimeout(closeTimer);
    const wasOpen = !palette.hidden && !palette.classList.contains('is-closing');
    if (wasOpen) return;
    // État neuf à chaque ouverture (y compris pendant l'animation de fermeture).
    if (palette.hidden) {
      lockScroll(true);
      release = trapFocus(palette);
    }
    palette.hidden = false;
    palette.classList.remove('is-closing');
    input.value = '';
    toast.textContent = '';
    selected = 0;
    render();
    input.focus();
  }

  function close() {
    if (palette.hidden || palette.classList.contains('is-closing')) return;
    palette.classList.add('is-closing');
    closeTimer = setTimeout(
      () => {
        palette.hidden = true;
        palette.classList.remove('is-closing');
        lockScroll(false);
        release?.();
        release = null;
      },
      reducedMotion() ? 0 : 200,
    );
  }

  const isOpen = () => !palette.hidden && !palette.classList.contains('is-closing');

  function initPalette() {
    input.addEventListener('input', () => {
      selected = 0;
      render();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!filtered.length) return;
        selected = (selected + (e.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length;
        render();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        execute(filtered[selected]);
      }
    });
    list.addEventListener('mousemove', (e) => {
      const item = e.target.closest('[data-index]');
      if (item && Number(item.dataset.index) !== selected) {
        selected = Number(item.dataset.index);
        render();
      }
    });
    list.addEventListener('click', (e) => {
      const item = e.target.closest('[data-index]');
      if (item) execute(filtered[Number(item.dataset.index)]);
    });
    palette.addEventListener('click', (e) => e.target.closest('[data-close]') && close());
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        isOpen() ? close() : open();
      } else if (e.key === 'Escape' && isOpen()) {
        close();
      }
    });
    // Rafraîchit les libellés si la langue change pendant que la palette est ouverte.
    document.addEventListener('langchange', () => isOpen() && render());
  }

  return { open, close, isOpen, initPalette };
})();

/* ════════════════════ contact ════════════════════ */
const Contact = (() => {
  const { t } = I18n;
  const { $, esc, icon } = Utils;

  const { l } = I18n;

  /* Sujets rapides : un clic remplit le champ « Sujet », sans écraser un sujet saisi à la main. */
  let topic = -1;
  const topicLabels = () => contactTopics.flatMap((x) => [x.fr, x.en]);

  function renderTopics() {
    $('#contact-topics').innerHTML = contactTopics
      .map((x, i) => `<button type="button" class="topic" data-topic="${i}" aria-pressed="${i === topic}">${esc(l(x))}</button>`)
      .join('');
  }

  function selectTopic(i) {
    const form = $('#contact-form');
    const subject = form.elements.subject;
    if (!subject.value.trim() || topicLabels().includes(subject.value.trim())) {
      subject.value = l(contactTopics[i]);
      if (touched.has('subject')) validateField(form, 'subject');
    }
    topic = i;
    renderTopics();
  }

  const EMAILJS_SRC = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4.4.1/dist/email.min.js';

  const rules = {
    name: (v) => v.length >= 2 || 'contact.v.name',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'contact.v.email',
    subject: (v) => v.length >= 3 || 'contact.v.subject',
    message: (v) => v.length >= 10 || 'contact.v.message',
    human: (checked) => checked || 'contact.v.human',
  };

  /** Un envoi moins de 3 s après l'affichage du formulaire vient d'un robot. */
  const MIN_FILL_MS = 3000;
  let startedAt = 0;

  const touched = new Set();
  let lastStatus = null;

  /* ---------- Google reCAPTCHA v2, vérifié par EmailJS (sinon, case simple) ---------- */
  const RECAPTCHA_SRC = 'https://www.google.com/recaptcha/api.js';
  const useRecaptcha = () => Boolean(EMAILJS.recaptchaSiteKey);
  let recaptchaId = null;

  function renderRecaptcha() {
    if (recaptchaId !== null || !window.grecaptcha?.render) return;
    const form = $('#contact-form');
    const revalidate = () => touched.has('human') && validateField(form, 'human');
    recaptchaId = window.grecaptcha.render('recaptcha', {
      sitekey: EMAILJS.recaptchaSiteKey,
      theme: 'dark',
      callback: revalidate,
      'expired-callback': revalidate,
    });
  }

  /** Charge le script de Google seulement à l'approche du formulaire (il pèse plusieurs centaines de Ko). */
  function loadRecaptcha() {
    if (window.grecaptcha?.render) return renderRecaptcha();
    if (document.querySelector(`script[src^="${RECAPTCHA_SRC}"]`)) return;
    window.onRecaptchaLoad = renderRecaptcha;
    const s = document.createElement('script');
    s.src = `${RECAPTCHA_SRC}?onload=onRecaptchaLoad&render=explicit&hl=${I18n.getLang()}`;
    s.async = true;
    document.head.append(s);
  }

  const recaptchaToken = () => (recaptchaId === null ? '' : window.grecaptcha.getResponse(recaptchaId));

  function validateField(form, name) {
    const input = form.elements[name];
    let value = input.type === 'checkbox' ? input.checked : input.value.trim();
    if (name === 'human' && useRecaptcha()) value = Boolean(recaptchaToken());
    const result = rules[name](value);
    const error = result === true ? '' : t(result);
    $(`#f-${name}-err`).textContent = error;
    input.setAttribute('aria-invalid', error ? 'true' : 'false');
    return !error;
  }

  function loadEmailJS() {
    if (window.emailjs) return Promise.resolve(window.emailjs);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = EMAILJS_SRC;
      s.onload = () => resolve(window.emailjs);
      s.onerror = reject;
      document.head.append(s);
    });
  }

  function setStatus(type) {
    lastStatus = type;
    const box = $('#form-status');
    if (!type) {
      box.innerHTML = '';
      return;
    }
    const mail = `<a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>.`;
    box.innerHTML =
      type === 'success'
        ? esc(t('contact.success'))
        : `${esc(t(type === 'error' ? 'contact.error' : 'contact.notConfigured'))} ${mail}`;
  }

  function setLoading(loading) {
    const btn = $('#submit-btn');
    btn.disabled = loading;
    btn.innerHTML = loading
      ? `<span class="spinner" aria-hidden="true"></span><span>${esc(t('contact.sending'))}</span>`
      : `<span data-i18n="contact.send">${esc(t('contact.send'))}</span>${icon('send', 16)}`;
  }

  function initContact() {
    const form = $('#contact-form');
    startedAt = Date.now();
    setLoading(false);
    renderTopics();
    if (useRecaptcha()) {
      $('.human').hidden = true;
      $('#recaptcha').hidden = false;
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io.disconnect();
            loadRecaptcha();
          }
        }, { rootMargin: '400px' });
        io.observe(form);
      }
      form.addEventListener('focusin', loadRecaptcha, { once: true });
    }
    $('#contact-topics').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-topic]');
      if (btn) selectTopic(Number(btn.dataset.topic));
    });

    Object.keys(rules).forEach((name) => {
      const input = form.elements[name];
      // La case « Je ne suis pas un robot » n'est vérifiée qu'à l'envoi, ou dès qu'on la coche.
      if (input.type !== 'checkbox') {
        input.addEventListener('blur', () => {
          touched.add(name);
          validateField(form, name);
        });
      }
      input.addEventListener('input', () => touched.has(name) && validateField(form, name));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      Object.keys(rules).forEach((n) => touched.add(n));
      const results = Object.keys(rules).map((n) => validateField(form, n));
      if (results.includes(false)) {
        form.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }
      if (form.elements.website.value || Date.now() - startedAt < MIN_FILL_MS) return; // robot (champ piège, envoi instantané)

      const { serviceId, templateId, publicKey } = EMAILJS;
      if (!serviceId || !templateId || !publicKey) {
        setStatus('unconfigured');
        return;
      }

      setLoading(true);
      setStatus(null);
      try {
        const emailjs = await loadEmailJS();
        await emailjs.send(
          serviceId,
          templateId,
          {
            from_name: form.elements.name.value.trim(),
            reply_to: form.elements.email.value.trim(),
            subject: form.elements.subject.value.trim(),
            message: form.elements.message.value.trim(),
            to_email: profile.email,
            ...(useRecaptcha() && { 'g-recaptcha-response': recaptchaToken() }),
          },
          // Anti-spam : pas d'envoi depuis un navigateur automatisé, au plus un message toutes les 10 s.
          { publicKey, blockHeadless: true, limitRate: { id: 'contact', throttle: 10000 } },
        );
        form.reset();
        touched.clear();
        topic = -1;
        renderTopics();
        setStatus('success');
      } catch {
        setStatus('error');
      } finally {
        setLoading(false);
        // Une réponse reCAPTCHA ne sert qu'une fois : nouvelle case à cocher pour le message suivant.
        if (recaptchaId !== null) window.grecaptcha.reset(recaptchaId);
      }
    });
  }

  /** Retraduit les messages affichés après un changement de langue. */
  function refreshContact() {
    const form = $('#contact-form');
    if (topic >= 0 && topicLabels().includes(form.elements.subject.value.trim())) form.elements.subject.value = l(contactTopics[topic]);
    renderTopics();
    touched.forEach((name) => validateField(form, name));
    if (lastStatus) setStatus(lastStatus);
    setLoading($('#submit-btn').disabled);
  }

  return { initContact, refreshContact };
})();

/* ════════════════════ main ════════════════════ */
const Main = (() => {
  const { initContact, refreshContact } = Contact;
  const { initCounters, initLevels, initReveal, initScrollEffects } = Effects;
  const { applyStaticTranslations, getLang, onLangChange, setLang } = I18n;
  const { closeProject, initModal, openProject, refreshProject } = Modal;
  const { initPalette } = Palette;
  const { NAV, renderAll, setProjectFilter, setSkillFilter, showAllProjects, renderResults, nextResult } = Render;
  const { initSmoothScroll, lockScroll, scrollToId } = Scroll;
  const { $, $$, copyText, icon, reducedMotion, trapFocus } = Utils;

  /* ---------- Langue ---------- */
  const params = new URLSearchParams(location.search);
  if (params.get('lang') === 'en' || params.get('lang') === 'fr') setLang(params.get('lang'));

  function syncLangButtons() {
    $$('[data-lang]').forEach((a) => {
      if (a.dataset.lang === getLang()) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  /* ---------- Menu mobile ---------- */
  const nav = $('#nav');
  const burger = $('#burger');
  const mobileMenu = $('#menu');
  let releaseMenu = null;

  function setMenu(open) {
    if (open === nav.classList.contains('is-open')) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('data-i18n-attr', `aria-label:${open ? 'a11y.menuClose' : 'a11y.menu'}`);
    applyStaticTranslations(nav);
    lockScroll(open);
    $('#main').inert = open;
    document.querySelector('.footer').inert = open;
    if (open) {
      mobileMenu.hidden = false;
      releaseMenu = trapFocus(nav);
      requestAnimationFrame(() => nav.classList.add('is-open'));
    } else {
      nav.classList.remove('is-open');
      releaseMenu?.();
      releaseMenu = null;
      setTimeout(() => !nav.classList.contains('is-open') && (mobileMenu.hidden = true), 600);
    }
  }

  let activeSection = null;

  /* ---------- Scroll spy ---------- */
  function setActive(id) {
    activeSection = id;
    $$('[data-nav]').forEach((a) => {
      if (a.dataset.nav === activeSection) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  function initScrollSpy() {
    const visible = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        const current = NAV.find((id) => visible.get(id));
        if (current) setActive(current);
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    NAV.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  /* ---------- Délégation des clics ---------- */
  function initClicks() {
    document.addEventListener('click', async (e) => {
      const scrollLink = e.target.closest('[data-scroll]');
      if (scrollLink) {
        e.preventDefault();
        const id = scrollLink.dataset.scroll;
        if (nav.classList.contains('is-open')) {
          setMenu(false);
          setTimeout(() => scrollToId(id), 320);
        } else {
          scrollToId(id);
        }
        return;
      }
      const langBtn = e.target.closest('[data-lang]');
      // Vrais liens (suivis par Google) ; un clic simple change la langue sans recharger.
      if (langBtn && !(e.ctrlKey || e.metaKey || e.shiftKey)) {
        e.preventDefault();
        return setLang(langBtn.dataset.lang);
      }

      const skill = e.target.closest('[data-skill-filter]');
      if (skill) return setSkillFilter(skill.dataset.skillFilter);

      const projectFilter = e.target.closest('[data-project-filter]');
      if (projectFilter) return setProjectFilter(projectFilter.dataset.projectFilter);

      const project = e.target.closest('[data-project]');
      if (project) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        return openProject(project.dataset.project, project.closest('.project') ?? project);
      }

      if (e.target.closest('#projects-more')) return showAllProjects();

      const dot = e.target.closest('[data-result]');
      if (dot) {
        const i = Number(dot.dataset.result);
        renderResults(i);
        return $(`[data-result="${i}"]`).focus();
      }

      const copy = e.target.closest('[data-copy]');
      if (copy && (await copyText(copy.dataset.copy))) {
        copy.classList.add('is-copied');
        copy.innerHTML = icon('check', 15);
        setTimeout(() => {
          copy.classList.remove('is-copied');
          copy.innerHTML = icon('copy', 15);
        }, 1600);
      }
    });

    burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
  }

  /* ---------- Défilement automatique des résultats ---------- */
  function initResults() {
    if (reducedMotion()) return;
    const box = $('#results');
    let onScreen = false;
    new IntersectionObserver((entries) => (onScreen = entries[0].isIntersecting)).observe(box);
    // En pause au survol, au focus clavier et hors de l'écran.
    setInterval(() => onScreen && !document.hidden && !box.matches(':hover, :focus-within') && nextResult(), 5000);
  }

  /* ---------- Preloader ---------- */
  function hidePreloader() {
    return new Promise((resolve) => {
      const pre = $('#preloader');
      const skip = reducedMotion() || document.documentElement.classList.contains('no-preloader');
      const done = () => {
        pre.classList.add('is-done');
        document.body.classList.remove('is-loading');
        document.body.classList.add('is-ready');
        // Le contenu s'anime pendant que l'écran de chargement glisse, sans attendre la fin.
        resolve();
        setTimeout(() => pre.remove(), skip ? 0 : 700);
      };
      if (skip) return done();
      // Au plus 0,9 s : on attend les polices si elles arrivent avant.
      const minDelay = new Promise((r) => setTimeout(r, 700));
      const fonts = document.fonts?.ready ?? Promise.resolve();
      Promise.race([Promise.all([minDelay, fonts]), new Promise((r) => setTimeout(r, 900))]).then(done);
    });
  }

  /* ---------- Démarrage ---------- */
  applyStaticTranslations();
  renderAll();
  syncLangButtons();
  initSmoothScroll();
  initClicks();
  initScrollEffects();
  initResults();
  initScrollSpy();
  initModal();
  initCounters();
  initLevels();
  // Le reste n'est pas nécessaire au premier affichage : on le prépare quand le navigateur est libre.
  const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200));
  idle(() => {
    initPalette();
    initContact();
  });

  onLangChange(() => {
    renderAll();
    syncLangButtons();
    setActive(activeSection ?? 'home');
    // Le contenu vient d'être reconstruit : on l'affiche sans rejouer les animations.
    $$('.reveal').forEach((el) => el.classList.add('is-visible'));
    initCounters();
    refreshProject();
    refreshContact();
    document.dispatchEvent(new CustomEvent('langchange'));
  });

  hidePreloader().then(() => {
    initReveal();
    const hash = location.hash.slice(1);
    if (hash && document.getElementById(hash)) scrollToId(hash);
  });

  // Exposés pour le débogage dans la console.
  window.portfolio = { openProject, closeProject, setLang };

})();
