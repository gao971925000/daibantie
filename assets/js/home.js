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
    if (!dialog.open) {
      var policy = dialog.querySelector('details.uos-policy');
      if (policy) policy.open = true;
      dialog.showModal();
    }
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
  ['ios', 'harmonyos', 'harmony-pc'].forEach(function (id) {
    var copyButton = document.getElementById(id + '-copy');
    if (!copyButton) return;
    var dialog = document.getElementById(id);
    var link = document.getElementById(id + '-link');
    var status = document.getElementById(id + '-copy-status');
    var resetCopy;
    function copyFeedback(success) {
      if (!dialog.open) return;
      window.clearTimeout(resetCopy);
      copyButton.textContent = success ? '已复制' : '复制链接';
      status.textContent = success ? '' : '请长按或右键点击上方链接，选择「复制链接」。';
      resetCopy = window.setTimeout(function () { copyButton.textContent = '复制链接'; }, 2500);
    }
    function copySelection() {
      if (!dialog.open) return;
      var selection = window.getSelection();
      var copied = false;
      try {
        selection.selectAllChildren(link);
        copied = document.execCommand('copy');
      } catch (_) { /* The visible link still supports long-press copy. */ }
      if (copied) selection.removeAllRanges();
      copyFeedback(copied);
    }
    copyButton.addEventListener('click', function () {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link.href).then(function () { copyFeedback(true); }, copySelection);
          return;
        }
      } catch (_) { /* Some in-app browsers block clipboard access synchronously. */ }
      copySelection();
    });
    dialog.addEventListener('close', function () {
      window.clearTimeout(resetCopy);
      copyButton.textContent = '复制链接';
      status.textContent = '';
    });
  });
  var downloads = document.getElementById('download');
  var downloadHighlightTimer;
  function showDownloads(platform) {
    if (!downloads) return;
    var bounds = downloads.getBoundingClientRect();
    var alignPanel = innerWidth < 600 || bounds.bottom + scrollY > innerHeight;
    var top = alignPanel ? Math.max(0, bounds.top + scrollY - 20) : 0;
    window.scrollTo({ top: top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    downloads.classList.add('is-highlighted');
    window.clearTimeout(downloadHighlightTimer);
    downloadHighlightTimer = window.setTimeout(function () { downloads.classList.remove('is-highlighted'); }, 2200);
    // A Mac visitor still needs to choose between M series and Intel.
    var target = platform || (/Android/i.test(navigator.userAgent) ? 'mobile' : '');
    var link = target && downloads.querySelector('.platform-' + target + ' a[data-download]');
    (link || downloads).focus({ preventScroll: true });
  }
  function restoreSharedLink() {
    var id = location.hash.slice(1);
    // Keep previously shared links to the homepage reader and its chapters working.
    if (id === 'usage-guide' || /^guide-[a-z-]+$/.test(id)) {
      var chapter = id.replace(/^guide-tab-/, 'guide-');
      location.replace('usage-guide.html' + (id === 'usage-guide' ? '' : '#' + chapter));
      return;
    }
    if (id === 'macos-install-guide' && document.getElementById(id)) {
      openReader(document.getElementById(id), root.querySelector('.mac-install-link'));
      return;
    }
    var dialog = document.getElementById(id);
    if (dialog && dialog.tagName === 'DIALOG') { openReader(dialog, null); return; }
    if (id === 'android' || id === 'platform-mobile') { showDownloads('mobile'); return; }
    if (id === 'platform-win') { showDownloads('win'); return; }
    if (id === 'platform-mac' || id === 'platform-linux') { showDownloads(); return; }
    if (id === 'downloads' || id === 'download') { showDownloads(); return; }
    var aliases = { questions: 'faq', preview: 'appearance', top: 'dbt-top', main: 'dbt-top' };
    var target = aliases[id] && document.getElementById(aliases[id]);
    if (target) target.scrollIntoView();
  }
  window.addEventListener('hashchange', restoreSharedLink);
  if (location.hash === '#macos-install-guide') restoreSharedLink();
  else if (location.hash) requestAnimationFrame(restoreSharedLink);
  root.querySelectorAll('[data-download]').forEach(function (link) {
    var reset;
    link.addEventListener('click', function () {
      window.clearTimeout(reset);
      link.classList.add('is-downloading');
      var caption = link.querySelector('[data-download-caption]');
      if (caption) caption.textContent = '已请求下载';
      reset = window.setTimeout(function () {
        link.classList.remove('is-downloading');
        if (caption) caption.textContent = '';
      }, 1300);
    });
  });
})();
