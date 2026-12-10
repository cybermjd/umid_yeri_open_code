(function () {
  'use strict';

  var DICTS = {
    az: window.I18N_AZ || {},
    en: window.I18N_EN || {},
    ru: window.I18N_RU || {}
  };
  var DEFAULT_LANG = 'az';
  var STORAGE_KEY = 'uy-lang';
  var current = DEFAULT_LANG;

  function normalize(lang) {
    return Object.prototype.hasOwnProperty.call(DICTS, lang) ? lang : DEFAULT_LANG;
  }

  function readLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && DICTS[saved]) return saved;
    } catch (e) { /* storage may be unavailable */ }
    return DEFAULT_LANG;
  }

  function t(key, vars) {
    var dict = DICTS[current] || {};
    var fallback = DICTS[DEFAULT_LANG] || {};
    var value = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : fallback[key];
    if (value === undefined) value = key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        value = value.replace(new RegExp('\\{\\{' + name + '\\}\\}', 'g'), vars[name]);
      });
    }
    return value;
  }

  function setText(el, value) {
    if (el && el.textContent !== value) el.textContent = value;
  }

  function apply(lang) {
    current = normalize(lang);
    var html = document.documentElement;
    html.lang = current;
    html.dir = 'ltr';

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (key) setText(el, t(key));
    });

    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      if (key) el.innerHTML = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key));
    });

    document.querySelectorAll('[data-lang-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang-set') === current ? 'true' : 'false');
    });

    document.querySelectorAll('.lang-switch').forEach(function (group) {
      group.setAttribute('aria-label', t('a11y.language'));
    });
    document.querySelectorAll('.amount-grid, .modal-amounts').forEach(function (group) {
      group.setAttribute('aria-label', t('a11y.amount'));
    });
    var filters = document.querySelector('.media-filters');
    if (filters) filters.setAttribute('aria-label', t('a11y.galleryFilter'));
    var tabs = document.querySelector('.support-tabs');
    if (tabs) tabs.setAttribute('aria-label', t('a11y.tabs'));
    document.querySelectorAll('[data-close-dialog]').forEach(function (btn) {
      btn.setAttribute('aria-label', t('a11y.close'));
    });
    var prev = document.getElementById('lightboxPrev');
    var next = document.getElementById('lightboxNext');
    if (prev) prev.setAttribute('aria-label', t('a11y.prev'));
    if (next) next.setAttribute('aria-label', t('a11y.next'));
    var searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.setAttribute('aria-label', t('a11y.search'));

    document.title = t('meta.title');
    var description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', t('meta.description'));
    var ogTitle = document.querySelector('meta[property="og:title"]');
    var ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogTitle) ogTitle.setAttribute('content', t('hero.title').replace(/<[^>]+>/g, ''));
    if (ogDescription) ogDescription.setAttribute('content', t('meta.description'));

    var menuToggle = document.querySelector('.menu-toggle');
    if (menuToggle) {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-label', expanded ? t('a11y.closeMenu') : t('a11y.openMenu'));
    }

    try { localStorage.setItem(STORAGE_KEY, current); } catch (e) { /* ignore */ }
    var event;
    try {
      event = new CustomEvent('uy:languagechange', { detail: { lang: current } });
    } catch (e) {
      event = document.createEvent('CustomEvent');
      event.initCustomEvent('uy:languagechange', false, false, { lang: current });
    }
    document.dispatchEvent(event);
  }

  window.UYI18N = {
    t: t,
    current: function () { return current; },
    apply: apply
  };

  current = readLang();

  function boot() {
    apply(current);
    document.querySelectorAll('[data-lang-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang-set');
        if (lang && lang !== current) apply(lang);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
}());
