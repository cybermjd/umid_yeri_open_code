/* =========================================================
   Ümid Yeri — interactions
   ========================================================= */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tr(key, vars) {
    return window.UYI18N ? window.UYI18N.t(key, vars) : key;
  }
  function currentLang() {
    return window.UYI18N ? window.UYI18N.current() : 'az';
  }
  function formatNumber(value) {
    var grouped = String(Math.max(0, Math.round(value))).replace(/\B(?=(\d{3})+(?!\d))/g, currentLang() === 'en' ? ',' : '\u00a0');
    return grouped;
  }
  function storageGet(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }
  function rafThrottle(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {
        queued = false;
        fn();
      });
    };
  }
  function textOf(el) {
    return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  /* ---------------- elements ---------------- */
  var body = document.body;
  var header = $('.site-header');
  var menuToggle = $('.menu-toggle');
  var mobileMenu = $('#mobileMenu');
  var themeColorMeta = $('#themeColorMeta');
  var donationDialog = $('#donationDialog');
  var searchDialog = $('#searchDialog');
  var cartDialog = $('#cartDialog');
  var checkoutDialog = $('#checkoutDialog');
  var legalDialog = $('#legalDialog');
  var lightbox = $('#lightbox');
  var toastEl = $('#toast');
  var toastText = $('#toastText');

  /* ---------------- theme ---------------- */
  function setTheme(theme, persist) {
    var next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    $$('[data-theme-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-set') === next ? 'true' : 'false');
    });
    if (themeColorMeta) themeColorMeta.setAttribute('content', next === 'light' ? '#f7f2e9' : '#0c0b0a');
    if (persist) {
      try { window.localStorage.setItem('uy-theme', next); } catch (e) { /* ignore */ }
    }
  }

  function initTheme() {
    var stored = 'dark';
    try { stored = window.localStorage.getItem('uy-theme') || 'dark'; } catch (e) { /* ignore */ }
    setTheme(stored, false);
    $$('[data-theme-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setTheme(btn.getAttribute('data-theme-set'), true);
      });
    });
  }

  /* ---------------- scroll / header ---------------- */
  function initHeader() {
    var onScroll = rafThrottle(function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      updateActiveNav();
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function updateActiveNav() {
    if (!header) return;
    var links = $$('.main-nav a[href^="#"]');
    if (!links.length) return;
    var marker = window.scrollY + header.offsetHeight + window.innerHeight * 0.3;
    var currentSection = null;
    $$('main section[id]').forEach(function (section) {
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= marker) currentSection = section;
    });
    var activeId = currentSection ? currentSection.id : '';
    var hasLink = links.some(function (link) {
      return link.getAttribute('href') === '#' + activeId;
    });
    if (!hasLink) activeId = '';
    links.forEach(function (link) {
      if (activeId && link.getAttribute('href') === '#' + activeId) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /* ---------------- mobile menu ---------------- */
  function isMenuOpen() {
    return !!mobileMenu && !mobileMenu.hidden;
  }

  function setMenu(open) {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.hidden = !open;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? tr('a11y.closeMenu') : tr('a11y.openMenu'));
    syncBodyLock();
  }

  function initMenu() {
    if (!menuToggle) return;
    menuToggle.addEventListener('click', function () { setMenu(!isMenuOpen()); });
    $$('.mobile-nav a, .mobile-menu-foot a, .mobile-menu-foot button').forEach(function (el) {
      el.addEventListener('click', function () {
        if (el.hasAttribute('data-open-search') || el.hasAttribute('data-open-cart') ||
            el.hasAttribute('data-open-donation') || el.hasAttribute('data-lang-set')) return;
        setMenu(false);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isMenuOpen()) setMenu(false);
    });
    window.addEventListener('resize', rafThrottle(function () {
      if (window.innerWidth > 1240 && isMenuOpen()) setMenu(false);
    }));
  }

  /* ---------------- dialogs ---------------- */
  function anyDialogOpen() {
    return $$('dialog[open]').length > 0;
  }

  function syncBodyLock() {
    body.classList.toggle('is-locked', isMenuOpen() || anyDialogOpen());
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (isMenuOpen()) setMenu(false);
    $$('dialog[open]').forEach(function (other) {
      if (other !== dialog) closeDialog(other);
    });
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    syncBodyLock();
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (dialog.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    syncBodyLock();
  }

  function initDialogs() {
    $$('dialog').forEach(function (dialog) {
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog) closeDialog(dialog);
      });
      dialog.addEventListener('close', function () {
        syncBodyLock();
      });
    });
    $$('[data-close-dialog]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dialog = btn.closest('dialog');
        if (dialog) closeDialog(dialog);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = $$('dialog[open]');
      if (!open.length) return;
      e.preventDefault();
      closeDialog(open[open.length - 1]);
    });
  }

  /* ---------------- reveal ---------------- */
  function initReveal() {
    var items = $$('[data-reveal]');
    if (!items.length) return;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------- counters ---------------- */
  function counterFinal(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    el.textContent = formatNumber(target) + suffix;
    el.setAttribute('data-counted', 'true');
  }

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1700;
    var start = null;
    function frame(now) {
      if (!start) start = now;
      var progress = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(target * eased) + suffix;
      if (progress < 1) window.requestAnimationFrame(frame);
      else {
        el.textContent = formatNumber(target) + suffix;
        el.setAttribute('data-counted', 'true');
      }
    }
    window.requestAnimationFrame(frame);
  }

  function initCounters() {
    var els = $$('[data-count]');
    if (!els.length) return;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      els.forEach(counterFinal);
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) {
      el.textContent = formatNumber(0) + (el.getAttribute('data-suffix') || '');
      observer.observe(el);
    });
  }

  /* ---------------- toast ---------------- */
  var toastTimer = null;
  function showToast(message) {
    if (!toastEl || !toastText) return;
    toastText.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 4200);
  }

  /* ---------------- donation amounts ---------------- */
  var supportValue = 10;
  var supportButtons = $$('.donation-card .amount-btn[data-amount]');
  var supportCustom = $('[data-custom-amount]');
  var supportLabel = $('[data-selected-amount]');

  function paintSupport(value, source) {
    if (supportLabel) supportLabel.textContent = value + ' \u20BC';
    supportButtons.forEach(function (btn) {
      btn.classList.toggle('is-active', source === 'preset' && parseInt(btn.getAttribute('data-amount'), 10) === value);
    });
  }

  function initSupportAmounts() {
    if (!supportButtons.length) return;
    supportButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        supportValue = parseInt(btn.getAttribute('data-amount'), 10) || 10;
        if (supportCustom) supportCustom.value = '';
        paintSupport(supportValue, 'preset');
      });
    });
    if (supportCustom) {
      supportCustom.addEventListener('input', function () {
        var value = parseInt(supportCustom.value, 10);
        if (!value || value < 1) {
          supportValue = 10;
          paintSupport(supportValue, 'preset');
          return;
        }
        supportValue = Math.min(value, 100000);
        paintSupport(supportValue, 'custom');
      });
      supportCustom.addEventListener('blur', function () {
        var value = parseInt(supportCustom.value, 10);
        if (!value || value < 1) {
          supportCustom.value = '';
          supportValue = 10;
          paintSupport(supportValue, 'preset');
        }
      });
    }
    paintSupport(supportValue, 'preset');
  }

  var modalValue = 10;
  var modalButtons = $$('[data-modal-amount]');
  var modalCustom = $('[data-modal-custom]');
  var modalLabel = $('[data-modal-selected]');

  function paintModal(value, source) {
    if (modalLabel) modalLabel.textContent = value + ' \u20BC';
    modalButtons.forEach(function (btn) {
      btn.classList.toggle('is-active', source === 'preset' && parseInt(btn.getAttribute('data-modal-amount'), 10) === value);
    });
  }

  function initModalAmounts() {
    modalButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        modalValue = parseInt(btn.getAttribute('data-modal-amount'), 10) || 10;
        if (modalCustom) modalCustom.value = '';
        paintModal(modalValue, 'preset');
      });
    });
    if (modalCustom) {
      modalCustom.addEventListener('input', function () {
        var value = parseInt(modalCustom.value, 10);
        if (!value || value < 1) {
          modalValue = 10;
          paintModal(modalValue, 'preset');
          return;
        }
        modalValue = Math.min(value, 100000);
        paintModal(modalValue, 'custom');
      });
    }
    paintModal(modalValue, 'preset');
  }

  function openDonation() {
    modalValue = 10;
    if (modalCustom) modalCustom.value = '';
    paintModal(modalValue, 'preset');
    openDialog(donationDialog);
  }

  /* ---------------- support tabs ---------------- */
  function setSupportTab(name, focusTab) {
    var tabs = $$('.support-tab[data-tab-target]');
    var panels = $$('.support-panel[data-panel]');
    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-tab-target') === name;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    panels.forEach(function (panel) {
      var active = panel.getAttribute('data-panel') === name;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  }

  function initTabs() {
    var tabs = $$('.support-tab[data-tab-target]');
    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        setSupportTab(tab.getAttribute('data-tab-target'), false);
      });
      tab.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var next = tabs[(index + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        setSupportTab(next.getAttribute('data-tab-target'), true);
      });
    });
    $$('[data-open-tab]').forEach(function (link) {
      link.addEventListener('click', function () {
        setSupportTab(link.getAttribute('data-open-tab'), false);
      });
    });
  }

  /* ---------------- legal ---------------- */
  var legalType = 'privacy';

  function renderLegal(type) {
    legalType = type;
    var title = $('#legalTitle');
    var bodyEl = $('#legalBody');
    if (title) title.textContent = tr('legal.' + type + 'Title');
    if (bodyEl) bodyEl.innerHTML = tr('legal.' + type + 'Body');
  }

  function initLegal() {
    $$('[data-legal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderLegal(btn.getAttribute('data-legal'));
        openDialog(legalDialog);
      });
    });
  }

  /* ---------------- cart ---------------- */
  function readCart() {
    var raw = storageGet('uy-cart', {});
    var clean = {};
    if (!raw || typeof raw !== 'object') return clean;
    Object.keys(raw).forEach(function (id) {
      var qty = parseInt(raw[id], 10);
      if (/^p[1-6]$/.test(id) && qty > 0) clean[id] = Math.min(qty, 99);
    });
    return clean;
  }

  var cart = readCart();

  function saveCart() {
    storageSet('uy-cart', cart);
  }

  function cartQuantity() {
    return Object.keys(cart).reduce(function (sum, id) { return sum + cart[id]; }, 0);
  }

  function productData(id) {
    var card = document.getElementById('product-' + id);
    if (!card) return null;
    var titleEl = card.querySelector('h3');
    var priceEl = card.querySelector('[data-price-display]');
    var img = card.querySelector('.product-media img');
    var price = priceEl ? parseInt(priceEl.getAttribute('data-price'), 10) : 0;
    if (!price) return null;
    return {
      id: id,
      title: textOf(titleEl),
      price: price,
      image: img ? img.getAttribute('src') : ''
    };
  }

  function makeIcon(name, className) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', className || 'icon');
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  }

  function updateCartBadges() {
    var count = cartQuantity();
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = String(count);
      el.setAttribute('data-cart-count', String(count));
    });
  }

  function renderCart() {
    var itemsEl = $('#cartItems');
    var emptyEl = $('#cartEmpty');
    var totalEl = $('[data-cart-total]');
    var shell = $('.cart-shell');
    if (!itemsEl) return;
    itemsEl.innerHTML = '';
    var ids = Object.keys(cart);
    var total = 0;
    var rows = 0;

    ids.forEach(function (id) {
      var product = productData(id);
      if (!product) return;
      var qty = cart[id];
      var lineTotal = product.price * qty;
      total += lineTotal;
      rows += 1;

      var item = document.createElement('div');
      item.className = 'cart-item';
      var img = document.createElement('img');
      img.className = 'cart-item-img';
      img.src = product.image;
      img.alt = product.title;
      img.width = 68;
      img.height = 68;
      item.appendChild(img);

      var bodyEl = document.createElement('div');
      bodyEl.className = 'cart-item-body';

      var top = document.createElement('div');
      top.className = 'cart-item-top';
      var title = document.createElement('span');
      title.className = 'cart-item-title';
      title.textContent = product.title;
      var remove = document.createElement('button');
      remove.className = 'cart-remove';
      remove.type = 'button';
      remove.setAttribute('aria-label', tr('cart.remove') + ': ' + product.title);
      remove.appendChild(makeIcon('trash'));
      remove.addEventListener('click', function () { removeCartItem(id); });
      top.appendChild(title);
      top.appendChild(remove);
      bodyEl.appendChild(top);

      var unit = document.createElement('p');
      unit.className = 'cart-item-price';
      unit.textContent = product.price + ' \u20BC';
      bodyEl.appendChild(unit);

      var foot = document.createElement('div');
      foot.className = 'cart-item-foot';
      var qtyWrap = document.createElement('div');
      qtyWrap.className = 'qty';
      var minus = document.createElement('button');
      minus.type = 'button';
      minus.setAttribute('aria-label', tr('cart.decrease'));
      minus.appendChild(makeIcon('minus'));
      minus.addEventListener('click', function () { changeCartQty(id, -1); });
      var qtyValue = document.createElement('span');
      qtyValue.textContent = String(qty);
      var plus = document.createElement('button');
      plus.type = 'button';
      plus.setAttribute('aria-label', tr('cart.increase'));
      plus.appendChild(makeIcon('plus'));
      plus.addEventListener('click', function () { changeCartQty(id, 1); });
      qtyWrap.appendChild(minus);
      qtyWrap.appendChild(qtyValue);
      qtyWrap.appendChild(plus);

      var line = document.createElement('span');
      line.className = 'cart-line-total';
      line.textContent = lineTotal + ' \u20BC';
      foot.appendChild(qtyWrap);
      foot.appendChild(line);
      bodyEl.appendChild(foot);
      item.appendChild(bodyEl);
      itemsEl.appendChild(item);
    });

    if (emptyEl) emptyEl.hidden = rows > 0;
    itemsEl.hidden = rows === 0;
    if (shell) shell.classList.toggle('is-empty', rows === 0);
    if (totalEl) totalEl.textContent = total + ' \u20BC';
    updateCartBadges();
  }

  function addToCart(id) {
    var product = productData(id);
    if (!product) return;
    cart[id] = Math.min((cart[id] || 0) + 1, 99);
    saveCart();
    renderCart();
    showToast(tr('toast.added') + ' ' + product.title);
  }

  function changeCartQty(id, delta) {
    if (!cart[id]) return;
    cart[id] += delta;
    if (cart[id] > 99) cart[id] = 99;
    if (cart[id] <= 0) {
      delete cart[id];
      showToast(tr('toast.removed'));
    }
    saveCart();
    renderCart();
  }

  function removeCartItem(id) {
    if (!cart[id]) return;
    delete cart[id];
    saveCart();
    renderCart();
    showToast(tr('toast.removed'));
  }

  function openCart() {
    renderCart();
    openDialog(cartDialog);
  }

  function renderCheckoutSummary() {
    var summaryEl = $('#checkoutSummary');
    if (!summaryEl) return false;
    summaryEl.innerHTML = '';
    var ids = Object.keys(cart);
    var total = 0;
    var rows = 0;
    ids.forEach(function (id) {
      var product = productData(id);
      if (!product) return;
      var qty = cart[id];
      var lineTotal = product.price * qty;
      total += lineTotal;
      rows += 1;
      var line = document.createElement('div');
      line.className = 'checkout-summary-line';
      var label = document.createElement('span');
      label.textContent = product.title + ' × ' + qty;
      var amount = document.createElement('strong');
      amount.textContent = lineTotal + ' \u20BC';
      line.appendChild(label);
      line.appendChild(amount);
      summaryEl.appendChild(line);
    });
    if (!rows) return false;
    var totalLine = document.createElement('div');
    totalLine.className = 'checkout-summary-line checkout-summary-total';
    var totalLabel = document.createElement('span');
    totalLabel.textContent = tr('cart.total');
    var totalValue = document.createElement('strong');
    totalValue.textContent = total + ' \u20BC';
    totalLine.appendChild(totalLabel);
    totalLine.appendChild(totalValue);
    summaryEl.appendChild(totalLine);
    return true;
  }

  function resetCheckout() {
    var form = $('#checkoutForm');
    if (!form) return;
    form.classList.remove('is-sent');
    form.reset();
    clearFormErrors(form);
    var success = form.querySelector('[data-form-success]');
    if (success) success.hidden = true;
    var summary = $('#checkoutSummary');
    if (summary) summary.hidden = false;
  }

  function openCheckout() {
    if (!cartQuantity()) {
      showToast(tr('toast.cartEmpty'));
      return;
    }
    resetCheckout();
    if (!renderCheckoutSummary()) return;
    closeDialog(cartDialog);
    openDialog(checkoutDialog);
    var first = $('#checkoutName');
    if (first) window.setTimeout(function () { first.focus(); }, 80);
  }

  function initCart() {
    $$('[data-add-to-cart]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        addToCart(btn.getAttribute('data-add-to-cart'));
      });
    });
    $$('[data-open-cart]').forEach(function (btn) {
      btn.addEventListener('click', openCart);
    });
    var checkoutBtn = $('#checkoutBtn');
    if (checkoutBtn) checkoutBtn.addEventListener('click', openCheckout);
    if (checkoutDialog) {
      checkoutDialog.addEventListener('close', resetCheckout);
    }
    renderCart();
  }

  /* ---------------- forms ---------------- */
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function clearFormErrors(form) {
    if (!form) return;
    $$('.field.is-invalid', form).forEach(function (field) { field.classList.remove('is-invalid'); });
    $$('[data-error]', form).forEach(function (err) { err.textContent = ''; });
    $$('[aria-invalid="true"]', form).forEach(function (input) { input.removeAttribute('aria-invalid'); });
  }

  function errorTargetFor(input, form) {
    var field = input.closest('.field');
    if (field) return { field: field, error: field.querySelector('[data-error]') };
    return { field: null, error: form.querySelector('[data-error]') };
  }

  function validateForm(form) {
    var valid = true;
    var firstInvalid = null;

    $$('input, select, textarea', form).forEach(function (input) {
      if (input.type === 'checkbox' || input.disabled || input.type === 'hidden') return;
      var value = input.value.trim();
      var message = '';
      if (input.required && !value) {
        message = tr('error.required');
      } else if (value && input.type === 'email' && !emailPattern.test(value)) {
        message = tr('error.email');
      } else if (value && input.hasAttribute('data-phone')) {
        var digits = (value.match(/\d/g) || []).length;
        if (digits < 7 || digits > 16) message = tr('error.phone');
      } else if (value && input.minLength > 0 && value.length < input.minLength) {
        message = tr('error.min', { n: input.minLength });
      }

      var target = errorTargetFor(input, form);
      if (message) {
        valid = false;
        input.setAttribute('aria-invalid', 'true');
        if (target.field) target.field.classList.add('is-invalid');
        if (target.error) target.error.textContent = message;
        if (!firstInvalid) firstInvalid = input;
      } else {
        input.removeAttribute('aria-invalid');
        if (target.field) target.field.classList.remove('is-invalid');
        if (target.error) target.error.textContent = '';
      }
    });

    var consent = form.querySelector('input[name="consent"]');
    if (consent && consent.required && !consent.checked) {
      valid = false;
      consent.setAttribute('aria-invalid', 'true');
      var consentError = form.querySelector('.checkbox-error');
      if (consentError) consentError.textContent = tr('error.consent');
      if (!firstInvalid) firstInvalid = consent;
    } else if (consent) {
      consent.removeAttribute('aria-invalid');
      var ce = form.querySelector('.checkbox-error');
      if (ce) ce.textContent = '';
    }

    if (firstInvalid) firstInvalid.focus();
    return valid;
  }

  var WHATSAPP_NUMBER = '994553116530';

  function fieldValue(form, name) {
    var field = form.elements[name];
    if (!field) return '';
    if (field.tagName === 'SELECT') {
      var option = field.options[field.selectedIndex];
      return option ? textOf(option) : field.value;
    }
    return field.value.trim();
  }

  function openPreparedLink(href, newTab) {
    var link = document.createElement('a');
    link.href = href;
    link.style.display = 'none';
    if (newTab) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
    document.body.appendChild(link);
    link.click();
    window.setTimeout(function () { link.remove(); }, 0);
  }

  function buildApplication(type, form) {
    var subject = type === 'volunteer' ? tr('support.volunteerTitle') :
      type === 'partner' ? tr('support.partnerTitle') : fieldValue(form, 'subject');
    var lines = ['*' + subject + '*', ''];

    if (type === 'partner') {
      lines.push(tr('form.org') + ': ' + fieldValue(form, 'organization'));
    }
    lines.push(tr('form.name') + ': ' + fieldValue(form, 'name'));
    if (form.elements.phone) lines.push(tr('form.phone') + ': ' + fieldValue(form, 'phone'));
    if (form.elements.email) lines.push(tr('form.email') + ': ' + fieldValue(form, 'email'));
    if (type === 'volunteer') {
      lines.push(tr('support.areaLabel') + ': ' + fieldValue(form, 'area'));
    } else if (type === 'partner') {
      lines.push(tr('support.partnerType') + ': ' + fieldValue(form, 'type'));
    }
    lines.push('');
    lines.push(tr('form.message') + ':');
    lines.push(fieldValue(form, 'message'));
    lines.push('');
    lines.push(tr('form.viaWebsite'));

    return lines.join('\n');
  }

  function buildOrderMessage(form) {
    var lines = [tr('cart.whatsappIntro'), ''];
    var total = 0;
    Object.keys(cart).forEach(function (id) {
      var product = productData(id);
      if (!product) return;
      var quantity = cart[id];
      var lineTotal = product.price * quantity;
      total += lineTotal;
      lines.push('• ' + product.title + ' × ' + quantity + ' — ' + lineTotal + ' \u20BC');
    });
    lines.push('');
    lines.push(tr('cart.total') + ': ' + total + ' \u20BC');
    lines.push('');
    lines.push(tr('form.name') + ': ' + fieldValue(form, 'name'));
    lines.push(tr('form.phone') + ': ' + fieldValue(form, 'phone'));
    lines.push(tr('form.email') + ': ' + fieldValue(form, 'email'));
    var note = fieldValue(form, 'note');
    if (note) lines.push(tr('form.note') + ': ' + note);
    return lines.join('\n');
  }

  function initForms() {
    $$('[data-form]').forEach(function (form) {
      var type = form.getAttribute('data-form-type');

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        clearFormErrors(form);

        if (!validateForm(form)) return;

        if (type === 'checkout') {
          var orderText = buildOrderMessage(form);
          openPreparedLink('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(orderText), true);
          var success = form.querySelector('[data-form-success]');
          if (success) success.hidden = false;
          form.classList.add('is-sent');
          var summary = $('#checkoutSummary');
          if (summary) summary.hidden = true;
          cart = {};
          saveCart();
          renderCart();
          showToast(tr('toast.order'));
          return;
        }

        var application = buildApplication(type, form);
        openPreparedLink('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(application), true);
        var formSuccess = form.querySelector('[data-form-success]');
        if (formSuccess) formSuccess.hidden = false;
        form.classList.add('is-sent');
        showToast(tr('toast.form'));
      });

      form.addEventListener('input', function (e) {
        var input = e.target;
        if (!input || !input.matches('input, select, textarea')) return;
        var target = errorTargetFor(input, form);
        if (target.field) target.field.classList.remove('is-invalid');
        if (target.error) target.error.textContent = '';
        input.removeAttribute('aria-invalid');
        var consentError = form.querySelector('.checkbox-error');
        if (input.name === 'consent' && consentError) consentError.textContent = '';
      });

      form.addEventListener('change', function (e) {
        if (e.target && e.target.name === 'consent') {
          var error = form.querySelector('.checkbox-error');
          if (error) error.textContent = '';
          e.target.removeAttribute('aria-invalid');
        }
      });
    });
  }

  /* ---------------- search ---------------- */
  var searchInput = $('#searchInput');
  var searchResults = $('#searchResults');
  var searchItems = [];

  function foldText(value) {
    var lower = String(value || '').toLocaleLowerCase(currentLang());
    lower = lower.replace(/\u0259/g, 'e').replace(/\u0131/g, 'i').replace(/\u015f/g, 's')
      .replace(/\u00e7/g, 'c').replace(/\u00f6/g, 'o').replace(/\u00fc/g, 'u').replace(/\u011f/g, 'g');
    if (lower.normalize) lower = lower.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return lower;
  }

  function buildSearchIndex() {
    searchItems = [];
    $$('[data-search-section]').forEach(function (section) {
      var heading = section.querySelector('h2');
      if (!heading || !section.id) return;
      var eyebrow = section.querySelector('.eyebrow');
      var content = section.textContent.replace(/\s+/g, ' ').trim();
      searchItems.push({
        type: 'section',
        title: textOf(heading),
        subtitle: textOf(eyebrow),
        href: '#' + section.id,
        id: section.id,
        hay: foldText(heading.textContent + ' ' + (eyebrow ? eyebrow.textContent : '') + ' ' + content)
      });
    });
    $$('.product-card').forEach(function (card) {
      var heading = card.querySelector('h3');
      if (!heading || !card.id) return;
      var meta = card.querySelector('.product-meta');
      var price = card.querySelector('[data-price-display]');
      searchItems.push({
        type: 'product',
        title: textOf(heading),
        subtitle: (meta ? textOf(meta) : '') + (price ? ' · ' + price.textContent.trim() : ''),
        href: '#' + card.id,
        id: card.id,
        hay: foldText(heading.textContent + ' ' + (meta ? meta.textContent : '') + ' ' + (price ? price.textContent : ''))
      });
    });
  }

  function renderSearchResults(query) {
    if (!searchResults) return;
    searchResults.innerHTML = '';
    var q = foldText((query || '').trim());
    var list;
    if (!q) {
      list = searchItems.filter(function (item) { return item.type === 'section'; }).slice(0, 8);
    } else {
      list = searchItems.filter(function (item) { return item.hay.indexOf(q) !== -1; }).slice(0, 14);
    }
    if (!list.length) {
      var empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = tr('search.empty');
      searchResults.appendChild(empty);
      return;
    }
    list.forEach(function (item) {
      var link = document.createElement('a');
      link.className = 'search-result';
      link.href = item.href;
      var iconWrap = document.createElement('span');
      iconWrap.className = 'search-result-icon';
      iconWrap.appendChild(makeIcon(item.type === 'product' ? 'bag' : 'arrow-right'));
      var copy = document.createElement('span');
      copy.className = 'search-result-copy';
      var strong = document.createElement('strong');
      strong.textContent = item.title;
      var meta = document.createElement('span');
      meta.textContent = item.type === 'product'
        ? tr('search.product') + (item.subtitle ? ' · ' + item.subtitle : '')
        : tr('search.section') + (item.subtitle ? ' · ' + item.subtitle : '');
      copy.appendChild(strong);
      copy.appendChild(meta);
      var arrow = makeIcon('arrow-up-right', 'search-result-arrow');
      link.appendChild(iconWrap);
      link.appendChild(copy);
      link.appendChild(arrow);
      link.addEventListener('click', function (e) {
        e.preventDefault();
        closeDialog(searchDialog);
        var target = document.getElementById(item.id);
        if (!target) return;
        try { window.history.replaceState(null, '', '#' + item.id); } catch (err) { /* file:// restriction */ }
        window.setTimeout(function () {
          target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
          if (item.type === 'product') {
            target.classList.add('is-flash');
            window.setTimeout(function () { target.classList.remove('is-flash'); }, 1600);
          }
        }, 60);
      });
      searchResults.appendChild(link);
    });
  }

  function openSearch() {
    buildSearchIndex();
    if (searchInput) searchInput.value = '';
    renderSearchResults('');
    openDialog(searchDialog);
    window.setTimeout(function () {
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    }, 60);
  }

  function initSearch() {
    $$('[data-open-search]').forEach(function (btn) {
      btn.addEventListener('click', openSearch);
    });
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        renderSearchResults(searchInput.value);
      });
      searchInput.addEventListener('keydown', function (e) {
        var links = searchResults ? $$('.search-result', searchResults) : [];
        if (e.key === 'ArrowDown' && links.length) {
          e.preventDefault();
          links[0].focus();
        } else if (e.key === 'Enter' && links.length) {
          e.preventDefault();
          links[0].click();
        }
      });
    }
    if (searchResults) {
      searchResults.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        var links = $$('.search-result', searchResults);
        var index = links.indexOf(document.activeElement);
        if (!links.length) return;
        e.preventDefault();
        if (e.key === 'ArrowDown') links[(index + 1) % links.length].focus();
        else links[(index - 1 + links.length) % links.length].focus();
      });
    }
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        openSearch();
      }
    });
  }

  /* ---------------- gallery / lightbox ---------------- */
  var galleryItems = $$('.gallery-item');
  var filterButtons = $$('.filter-btn[data-filter]');
  var lightboxItems = [];
  var lightboxIndex = 0;

  function currentLightboxItem() {
    return lightboxItems[lightboxIndex] || null;
  }

  function paintLightbox() {
    var item = currentLightboxItem();
    if (!item) return;
    var innerImg = item.querySelector('img');
    var full = item.getAttribute('data-full') || (innerImg ? innerImg.getAttribute('src') : '');
    var caption = textOf(item.querySelector('.gallery-overlay strong'));
    var credit = item.getAttribute('data-credit') || '';
    var image = $('#lightboxImage');
    var captionEl = $('#lightboxCaption');
    var creditEl = $('#lightboxCredit');
    var counter = $('#lightboxCounter');
    if (image && full) {
      image.src = full;
      image.alt = innerImg ? innerImg.getAttribute('alt') : caption;
    }
    if (captionEl) captionEl.textContent = caption;
    if (creditEl) creditEl.textContent = credit ? '© ' + credit : '';
    if (counter) counter.textContent = (lightboxIndex + 1) + ' / ' + lightboxItems.length;
  }

  function moveLightbox(delta) {
    if (!lightboxItems.length) return;
    lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
    paintLightbox();
  }

  function openLightbox(item) {
    lightboxItems = galleryItems.filter(function (el) { return !el.hidden; });
    lightboxIndex = lightboxItems.indexOf(item);
    if (lightboxIndex < 0) lightboxIndex = 0;
    paintLightbox();
    openDialog(lightbox);
  }

  function initGallery() {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        filterButtons.forEach(function (other) {
          var active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        galleryItems.forEach(function (item) {
          var hide = filter !== 'all' && item.getAttribute('data-category') !== filter;
          item.hidden = hide;
        });
        if (lightbox.open) closeDialog(lightbox);
      });
    });

    galleryItems.forEach(function (item) {
      item.addEventListener('click', function () { openLightbox(item); });
    });

    var prev = $('#lightboxPrev');
    var next = $('#lightboxNext');
    if (prev) prev.addEventListener('click', function () { moveLightbox(-1); });
    if (next) next.addEventListener('click', function () { moveLightbox(1); });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.open) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); moveLightbox(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); moveLightbox(1); }
    });
  }

  /* ---------------- language change ---------------- */
  document.addEventListener('uy:languagechange', function () {
    $$('[data-form]').forEach(clearFormErrors);
    renderCart();
    if (searchDialog && searchDialog.open) {
      buildSearchIndex();
      renderSearchResults(searchInput ? searchInput.value : '');
    }
    if (lightbox && lightbox.open) paintLightbox();
    if (legalDialog && legalDialog.open) renderLegal(legalType);
    if (checkoutDialog && checkoutDialog.open) {
      var checkoutForm = $('#checkoutForm');
      if (checkoutForm && !checkoutForm.classList.contains('is-sent')) renderCheckoutSummary();
    }
    if (searchResults) searchResults.setAttribute('aria-label', tr('search.title'));
  });

  /* ---------------- custom cursor ---------------- */
  function initCursor() {
    if (reducedMotion || !window.matchMedia) return;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return;

    var dot = document.createElement('div');
    var ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    document.documentElement.classList.add('has-custom-cursor');

    var pointerX = -100;
    var pointerY = -100;
    var ringX = -100;
    var ringY = -100;
    var visible = false;
    var interactiveSelector = 'a, button, [role="button"], input, select, textarea, label, summary';

    function placeDot() {
      dot.style.transform = 'translate3d(' + pointerX + 'px,' + pointerY + 'px,0)';
    }
    function show() {
      if (visible) return;
      visible = true;
      document.documentElement.classList.add('is-pointer-visible');
    }
    function hide() {
      if (!visible) return;
      visible = false;
      document.documentElement.classList.remove('is-pointer-visible');
      ring.classList.remove('is-hover', 'is-down');
    }
    function onMove(event) {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!visible) {
        ringX = pointerX;
        ringY = pointerY;
      }
      placeDot();
      show();
    }
    function onOver(event) {
      var target = event.target;
      if (!target || !target.closest) return;
      ring.classList.toggle('is-hover', !!target.closest(interactiveSelector));
    }
    function tick() {
      ringX += (pointerX - ringX) * 0.18;
      ringY += (pointerY - ringY) * 0.18;
      ring.style.transform = 'translate3d(' + ringX.toFixed(2) + 'px,' + ringY.toFixed(2) + 'px,0)';
      window.requestAnimationFrame(tick);
    }

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
    document.documentElement.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);
    $$('iframe').forEach(function (frame) {
      frame.addEventListener('mouseenter', hide);
      frame.addEventListener('mouseleave', show);
    });
    placeDot();
    window.requestAnimationFrame(tick);
  }

  /* ---------------- init ---------------- */
  function initDonationButtons() {
    $$('[data-open-donation]').forEach(function (btn) {
      btn.addEventListener('click', openDonation);
    });
  }

  function initMisc() {
    var yearEl = $('[data-year]');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    var searchResultsEl = $('#searchResults');
    if (searchResultsEl) searchResultsEl.setAttribute('aria-label', tr('search.title'));
  }

  function init() {
    initTheme();
    initHeader();
    initMenu();
    initDialogs();
    initReveal();
    initCounters();
    initSupportAmounts();
    initModalAmounts();
    initTabs();
    setSupportTab('volunteer', false);
    initLegal();
    initCart();
    initForms();
    initSearch();
    initGallery();
    initDonationButtons();
    initMisc();
    renderCart();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());
