(function () {
  'use strict';
  var root = document.getElementById('dbt-web-preview');
  if (!root) return;
  var returnFocus = new WeakMap();
  function lockPage() {
    document.documentElement.classList.toggle('site-dialog-open', Boolean(root.querySelector('dialog[open]')));
  }
  function openReader(dialog, trigger) {
    var parentReader = trigger && trigger.closest('dialog');
    var focusTarget = parentReader ? returnFocus.get(parentReader) : trigger;
    root.querySelectorAll('dialog[open]').forEach(function (other) { if (other !== dialog) other.close(); });
    if (focusTarget) returnFocus.set(dialog, focusTarget);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    var close = dialog.querySelector('.close');
    if (close) close.focus({ preventScroll: true });
    lockPage();
  }
  // A JS enhancement keeps reader buttons working in browsers without commandfor.
  root.addEventListener('click', function (event) {
    var button = event.target.closest('button[commandfor]');
    if (!button) return;
    var dialog = document.getElementById(button.getAttribute('commandfor'));
    if (!dialog || dialog.tagName !== 'DIALOG') return;
    event.preventDefault();
    if (button.getAttribute('command') === 'close') dialog.close();
    else openReader(dialog, button);
  });
  root.querySelectorAll('dialog').forEach(function (dialog) {
    dialog.addEventListener('click', function (event) {
      if (event.target !== dialog) return;
      var rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', function () {
      lockPage();
      var trigger = returnFocus.get(dialog);
      if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true });
      returnFocus.delete(dialog);
    });
    dialog.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        var section = dialog.querySelector(link.getAttribute('href'));
        if (!section) return;
        event.preventDefault();
        var head = dialog.querySelector('.reader-head');
        dialog.scrollTop += section.getBoundingClientRect().top - dialog.getBoundingClientRect().top - (head ? head.getBoundingClientRect().height : 0) - 15;
      });
    });
  });
  var downloadHighlightTimer;
  function showDownloads(event) {
    if (event) event.preventDefault();
    var downloads = document.getElementById('download');
    var top = innerWidth >= 600 ? 0 : Math.max(0, downloads.getBoundingClientRect().top + scrollY - 20);
    window.scrollTo({ top: top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    downloads.classList.add('is-highlighted');
    window.clearTimeout(downloadHighlightTimer);
    downloadHighlightTimer = window.setTimeout(function () { downloads.classList.remove('is-highlighted'); }, 3000);
    var selected = downloads.querySelector('input:checked');
    var platform = selected && selected.id.slice('platform-'.length);
    var card = platform && downloads.querySelector('.platform-' + platform + ' a[data-download]');
    if (card) card.focus({ preventScroll: true });
  }
  root.querySelectorAll('a[href="#download"]').forEach(function (link) { link.addEventListener('click', showDownloads); });
  function selectMobileTab() {
    var mobile = document.getElementById('platform-mobile');
    if (mobile) mobile.checked = true;
  }
  if (/Android/i.test(navigator.userAgent) && (!location.hash || /^#downloads?$/.test(location.hash))) selectMobileTab();
  function restoreSharedLink() {
    var id = location.hash.slice(1);
    // Keep previously shared links to the homepage reader and its chapters working.
    if (id === 'usage-guide' || /^guide-[a-z-]+$/.test(id)) {
      var chapter = id.replace(/^guide-tab-/, 'guide-');
      location.replace('usage-guide.html' + (id === 'usage-guide' ? '' : '#' + chapter));
      return;
    }
    if (id === 'macos-install-guide' && document.getElementById(id)) {
      var mac = document.getElementById('platform-mac');
      if (mac) mac.checked = true;
      openReader(document.getElementById(id), root.querySelector('.mac-install-link'));
      return;
    }
    var dialog = document.getElementById(id);
    if (dialog && dialog.tagName === 'DIALOG') { openReader(dialog, null); return; }
    if (id === 'android' || id === 'platform-mobile') { selectMobileTab(); showDownloads(); return; }
    if (id === 'downloads' || id === 'download') { showDownloads(); return; }
    var aliases = { questions: 'faq', preview: 'appearance', top: 'dbt-top', main: 'dbt-top' };
    var target = aliases[id] && document.getElementById(aliases[id]);
    if (target) target.scrollIntoView();
  }
  window.addEventListener('hashchange', restoreSharedLink);
  if (location.hash === '#macos-install-guide') restoreSharedLink();
  else if (location.hash) requestAnimationFrame(restoreSharedLink);
  root.querySelectorAll('[data-download]').forEach(function (link) {
    link.addEventListener('click', function () {
      link.classList.add('is-downloading');
      var caption = link.querySelector('[data-download-caption]');
      if (caption) caption.textContent = '已请求下载';
      window.setTimeout(function () { link.classList.remove('is-downloading'); }, 900);
    });
  });
})();
