/**
 * RCCG Peace Assembly LP 20 — main.js
 * Pure HTML/CSS/JS — no PHP. All logic client-side.
 *
 * Features:
 *  1.  Navbar scroll shadow + back-to-top
 *  2.  Hamburger / mobile menu + Escape close
 *  3.  Smooth scroll (82 px offset)
 *  4.  Active nav link tracking
 *  5.  Scroll-reveal (IntersectionObserver)
 *  6.  Animated stat counters
 *  7.  Testimonial slider (auto-play, swipe, dots)
 *  8.  Live countdown to next Sunday 8 AM WAT
 *  9.  Prayer Request modal + client validation + localStorage
 * 10.  Contact form modal + client validation + mailto fallback
 * 11.  Newsletter modal + localStorage duplicate check
 * 12.  Copy account number (Clipboard API + fallback)
 * 13.  Toast notifications
 * 14.  Hero scroll button
 */
(function () {
  'use strict';

  /* ────────────────────────────────────────────────────
     1. NAVBAR + BACK-TO-TOP
  ─────────────────────────────────────────────────── */
  var navbar    = document.getElementById('navbar');
  var backTop   = document.getElementById('backTop');

  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (navbar)  { navbar.classList.toggle('scrolled', y > 60); }
    if (backTop) { backTop.classList.toggle('show', y > 420); }
  }, { passive: true });

  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ────────────────────────────────────────────────────
     2. HAMBURGER MENU
  ─────────────────────────────────────────────────── */
  var hamburger  = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobileMenu');
  var mobileClose = document.getElementById('mobileClose');

  function openMenu() {
    if (!mobileMenu || !hamburger) { return; }
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    if (!mobileMenu || !hamburger) { return; }
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (hamburger) { hamburger.addEventListener('click', function () { mobileMenu.classList.contains('open') ? closeMenu() : openMenu(); }); }
  if (mobileClose) { mobileClose.addEventListener('click', closeMenu); }
  if (mobileMenu)  { mobileMenu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); }); }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenu(); closeAllModals(); }
  });

  /* ────────────────────────────────────────────────────
     3. SMOOTH SCROLL
  ─────────────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = this.getAttribute('href');
      if (!id || id === '#') { return; }
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 82, behavior: 'smooth' });
      }
    });
  });

  /* ────────────────────────────────────────────────────
     4. ACTIVE NAV LINKS
  ─────────────────────────────────────────────────── */
  var sections   = document.querySelectorAll('section[id]');
  var navAnchors = document.querySelectorAll('#navLinks a');

  window.addEventListener('scroll', function () {
    var pos = window.scrollY + 160;
    sections.forEach(function (sec) {
      if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
        navAnchors.forEach(function (a) { a.classList.remove('active'); });
        var match = document.querySelector('#navLinks a[href="#' + sec.id + '"]');
        if (match) { match.classList.add('active'); }
      }
    });
  }, { passive: true });

  /* ────────────────────────────────────────────────────
     5. SCROLL REVEAL
  ─────────────────────────────────────────────────── */
  if ('IntersectionObserver' in window) {
    var revIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('on'); revIO.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal,.reveal-l,.reveal-r').forEach(function (el) { revIO.observe(el); });
  } else {
    document.querySelectorAll('.reveal,.reveal-l,.reveal-r').forEach(function (el) { el.classList.add('on'); });
  }

  /* ────────────────────────────────────────────────────
     6. STAT COUNTERS
  ─────────────────────────────────────────────────── */
  function animCounter(el) {
    var target = parseInt(el.getAttribute('data-target'), 10);
    var steps  = Math.ceil(1800 / 16);
    var inc    = target / steps;
    var cur    = 0;
    var t = setInterval(function () {
      cur += inc;
      if (cur >= target) { el.textContent = target + '+'; clearInterval(t); }
      else { el.textContent = Math.floor(cur); }
    }, 16);
  }
  if ('IntersectionObserver' in window) {
    var cIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animCounter(e.target); cIO.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-target]').forEach(function (el) { cIO.observe(el); });
  }

  /* ────────────────────────────────────────────────────
     7. TESTIMONIAL SLIDER
  ─────────────────────────────────────────────────── */
  var slides = document.querySelectorAll('.testi-slide');
  var dots   = document.querySelectorAll('.testi-dot');
  var prevBtn = document.getElementById('testiPrev');
  var nextBtn = document.getElementById('testiNext');
  var cur = 0;
  var auto = null;

  function goTo(idx) {
    if (!slides.length) { return; }
    slides[cur].classList.remove('on');
    if (dots[cur]) { dots[cur].classList.remove('on'); }
    cur = ((idx % slides.length) + slides.length) % slides.length;
    slides[cur].classList.add('on');
    if (dots[cur]) { dots[cur].classList.add('on'); }
  }
  function resetAuto() { clearInterval(auto); auto = setInterval(function () { goTo(cur + 1); }, 5500); }

  if (prevBtn) { prevBtn.addEventListener('click', function () { goTo(cur - 1); resetAuto(); }); }
  if (nextBtn) { nextBtn.addEventListener('click', function () { goTo(cur + 1); resetAuto(); }); }
  dots.forEach(function (d) { d.addEventListener('click', function () { goTo(parseInt(d.getAttribute('data-idx'), 10)); resetAuto(); }); });

  var tTrack = document.querySelector('.testi-track');
  var tSX = 0;
  if (tTrack) {
    tTrack.addEventListener('touchstart', function (e) { tSX = e.changedTouches[0].screenX; }, { passive: true });
    tTrack.addEventListener('touchend',   function (e) {
      var diff = tSX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 44) { goTo(diff > 0 ? cur + 1 : cur - 1); resetAuto(); }
    }, { passive: true });
  }
  if (slides.length) { resetAuto(); }

  /* ────────────────────────────────────────────────────
     8. COUNTDOWN TO NEXT SUNDAY 8 AM WAT
  ─────────────────────────────────────────────────── */
  var cdD = document.getElementById('cdDays');
  var cdH = document.getElementById('cdHours');
  var cdM = document.getElementById('cdMins');
  var cdS = document.getElementById('cdSecs');

  function pad2(n) { return String(n).padStart(2, '0'); }

  function tickCD() {
    var now  = new Date();
    var next = new Date(now);
    var day  = now.getDay();
    var daysUntil = day === 0 ? (now.getHours() < 8 ? 0 : 7) : (7 - day);
    next.setDate(now.getDate() + daysUntil);
    next.setHours(8, 0, 0, 0);
    var diff = Math.max(0, next - now);
    if (cdD) { cdD.textContent = pad2(Math.floor(diff / 86400000)); }
    if (cdH) { cdH.textContent = pad2(Math.floor((diff % 86400000) / 3600000)); }
    if (cdM) { cdM.textContent = pad2(Math.floor((diff % 3600000) / 60000)); }
    if (cdS) { cdS.textContent = pad2(Math.floor((diff % 60000) / 1000)); }
  }
  tickCD();
  setInterval(tickCD, 1000);

  /* ────────────────────────────────────────────────────
     MODAL ENGINE
  ─────────────────────────────────────────────────── */
  function openModal(id) {
    var m = document.getElementById(id);
    if (!m) { return; }
    m.classList.add('open');
    document.body.style.overflow = 'hidden';
    var first = m.querySelector('input,select,textarea');
    if (first) { setTimeout(function () { first.focus(); }, 100); }
  }
  function closeModal(id) {
    var m = document.getElementById(id);
    if (!m) { return; }
    m.classList.remove('open');
    document.body.style.overflow = '';
  }
  function closeAllModals() {
    document.querySelectorAll('.modal-overlay.open').forEach(function (m) {
      m.classList.remove('open');
    });
    document.body.style.overflow = '';
  }

  /* Close on overlay click */
  document.querySelectorAll('.modal-overlay').forEach(function (overlay) {
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) { overlay.classList.remove('open'); document.body.style.overflow = ''; }
    });
  });

  /* Close buttons */
  document.querySelectorAll('.modal-close').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var m = btn.closest('.modal-overlay');
      if (m) { m.classList.remove('open'); document.body.style.overflow = ''; }
    });
  });

  /* Expose open functions globally */
  window.openPrayerModal   = function () { openModal('prayerModal'); };
  window.openContactModal  = function () { openModal('contactModal'); };
  window.openNlModal       = function () { openModal('nlModal'); };

  /* ────────────────────────────────────────────────────
     TOAST
  ─────────────────────────────────────────────────── */
  var toastEl   = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg, isError) {
    if (!toastEl) { return; }
    toastEl.textContent = msg;
    toastEl.className   = 'show' + (isError ? ' error' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.className = ''; }, 3800);
  }

  /* ────────────────────────────────────────────────────
     FORM VALIDATION HELPERS
  ─────────────────────────────────────────────────── */
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }

  function setErr(el, msg) {
    if (!el) { return; }
    el.classList.add('error');
    var old = el.parentNode.querySelector('.field-err');
    if (old) { old.remove(); }
    var sp = document.createElement('span');
    sp.className = 'field-err'; sp.textContent = msg;
    el.parentNode.appendChild(sp);
    el.addEventListener('input', function clr() {
      el.classList.remove('error');
      var e = el.parentNode.querySelector('.field-err');
      if (e) { e.remove(); }
      el.removeEventListener('input', clr);
    });
  }
  function clearAllErrs(form) {
    form.querySelectorAll('.field-err').forEach(function (e) { e.remove(); });
    form.querySelectorAll('.error').forEach(function (e) { e.classList.remove('error'); });
  }
  function getVal(form, name) { var el = form.querySelector('[name="' + name + '"]'); return el ? el.value.trim() : ''; }

  /* ────────────────────────────────────────────────────
     9. PRAYER MODAL
  ─────────────────────────────────────────────────── */
  var prayerForm = document.getElementById('prayerForm');
  var prayerChar = document.getElementById('prayerChar');
  var prayerReq  = document.getElementById('prRequest');

  if (prayerReq && prayerChar) {
    prayerReq.addEventListener('input', function () {
      var len = this.value.length;
      prayerChar.textContent = len + ' / 500';
      prayerChar.className = 'char-count' + (len > 500 ? ' over' : len > 450 ? ' warn' : '');
    });
  }

  if (prayerForm) {
    prayerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearAllErrs(prayerForm);
      var name     = getVal(prayerForm, 'name');
      var category = getVal(prayerForm, 'category');
      var request  = getVal(prayerForm, 'request');
      var ok = true;

      if (name.length < 2)    { setErr(prayerForm.querySelector('[name="name"]'),     'Please enter your name (at least 2 characters).'); ok = false; }
      if (!category)          { setErr(prayerForm.querySelector('[name="category"]'), 'Please select a prayer category.'); ok = false; }
      if (request.length < 10){ setErr(prayerForm.querySelector('[name="request"]'),  'Please describe your request (at least 10 characters).'); ok = false; }
      if (request.length > 500){ setErr(prayerForm.querySelector('[name="request"]'), 'Request must not exceed 500 characters.'); ok = false; }
      if (!ok) { return; }

      /* Save to localStorage */
      try {
        var prayers = JSON.parse(localStorage.getItem('rccg_prayers') || '[]');
        prayers.push({ name: name, category: category, request: request, date: new Date().toISOString() });
        localStorage.setItem('rccg_prayers', JSON.stringify(prayers));
      } catch (err) { /* localStorage may be unavailable */ }

      /* Show success inside modal */
      prayerForm.style.display = 'none';
      var sc = document.getElementById('prayerSuccess');
      if (sc) { sc.style.display = 'block'; }
    });
  }

  /* Reset prayer modal when closed */
  var prayerModal = document.getElementById('prayerModal');
  if (prayerModal) {
    prayerModal.addEventListener('transitionend', function () {
      if (!prayerModal.classList.contains('open')) {
        if (prayerForm) { prayerForm.reset(); prayerForm.style.display = ''; clearAllErrs(prayerForm); }
        var sc = document.getElementById('prayerSuccess');
        if (sc) { sc.style.display = 'none'; }
        if (prayerChar) { prayerChar.textContent = '0 / 500'; prayerChar.className = 'char-count'; }
      }
    });
  }

  /* ────────────────────────────────────────────────────
     10. CONTACT MODAL
  ─────────────────────────────────────────────────── */
  var contactForm = document.getElementById('contactForm');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearAllErrs(contactForm);
      var name    = getVal(contactForm, 'name');
      var email   = getVal(contactForm, 'email');
      var subject = getVal(contactForm, 'subject');
      var message = getVal(contactForm, 'message');
      var ok = true;

      if (name.length < 2)     { setErr(contactForm.querySelector('[name="name"]'),    'Please enter your full name.'); ok = false; }
      if (!validEmail(email))  { setErr(contactForm.querySelector('[name="email"]'),   'Please enter a valid email address.'); ok = false; }
      if (subject.length < 3)  { setErr(contactForm.querySelector('[name="subject"]'), 'Please enter a subject.'); ok = false; }
      if (message.length < 10) { setErr(contactForm.querySelector('[name="message"]'), 'Message must be at least 10 characters.'); ok = false; }
      if (!ok) { return; }

      /* Build mailto link */
      var body = 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message;
      var mailto = 'mailto:rccgpeaceassemblylp20@gmail.com'
                 + '?subject=' + encodeURIComponent(subject)
                 + '&body=' + encodeURIComponent(body);
      window.location.href = mailto;

      contactForm.reset(); clearAllErrs(contactForm);
      closeModal('contactModal');
      showToast('✅ Your email app is opening. Please send the message!', false);
    });
  }

  /* ────────────────────────────────────────────────────
     11. NEWSLETTER MODAL
  ─────────────────────────────────────────────────── */
  var nlForm = document.getElementById('nlForm');

  if (nlForm) {
    nlForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearAllErrs(nlForm);
      var emailEl = nlForm.querySelector('[name="nlEmail"]');
      var email   = emailEl ? emailEl.value.trim() : '';

      if (!validEmail(email)) { setErr(emailEl, 'Please enter a valid email address.'); return; }

      try {
        var subs = JSON.parse(localStorage.getItem('rccg_subscribers') || '[]');
        if (subs.indexOf(email) !== -1) {
          showToast('📧 Already subscribed! Thank you. 🙏', false);
          closeModal('nlModal');
          nlForm.reset();
          return;
        }
        subs.push(email);
        localStorage.setItem('rccg_subscribers', JSON.stringify(subs));
      } catch (err) { /* localStorage unavailable */ }

      nlForm.reset(); clearAllErrs(nlForm);
      closeModal('nlModal');
      showToast('🎉 Subscribed! Check your inbox soon. God bless you!', false);
    });
  }

  /* Also handle the inline footer newsletter form */
  var nlFooterForm = document.getElementById('nlFooterForm');
  if (nlFooterForm) {
    nlFooterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var emailEl = nlFooterForm.querySelector('input[type="email"]');
      var email   = emailEl ? emailEl.value.trim() : '';
      if (!validEmail(email)) { showToast('Please enter a valid email address.', true); return; }

      try {
        var subs = JSON.parse(localStorage.getItem('rccg_subscribers') || '[]');
        if (subs.indexOf(email) !== -1) { showToast('📧 Already subscribed! Thank you. 🙏', false); nlFooterForm.reset(); return; }
        subs.push(email);
        localStorage.setItem('rccg_subscribers', JSON.stringify(subs));
      } catch (err) { /* */ }

      nlFooterForm.reset();
      showToast('🎉 Subscribed! God bless you!', false);
    });
  }

  /* ────────────────────────────────────────────────────
     12. COPY ACCOUNT NUMBER
  ─────────────────────────────────────────────────── */
  window.copyAccNum = function () {
    var num = '2020080080';
    function fallback(text) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:absolute;left:-9999px;top:-9999px;';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); showToast('📋 Account number copied! God bless your giving 🙏', false); }
      catch (err) { showToast('Account: ' + text + ' — please copy manually.', true); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(num)
        .then(function () { showToast('📋 Account number copied! God bless your giving 🙏', false); })
        .catch(function () { fallback(num); });
    } else { fallback(num); }
  };

  /* ────────────────────────────────────────────────────
     14. HERO SCROLL BUTTON
  ─────────────────────────────────────────────────── */
  var heroScroll = document.querySelector('.hero-scroll');
  if (heroScroll) {
    heroScroll.addEventListener('click', function () {
      var t = document.getElementById('services');
      if (t) { window.scrollTo({ top: t.offsetTop - 82, behavior: 'smooth' }); }
    });
  }

}());
