(() => {
  'use strict';
  const local = (location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) &&
    new URLSearchParams(location.search).has('preview');
  const list = document.querySelector('#lessons');
  const dialog = document.querySelector('#player');
  const filePicker = dialog.querySelector('input');
  const localControls = dialog.querySelector('.local-file');
  const failure = dialog.querySelector('.failure');
  const trackError = dialog.querySelector('.track-error');
  let video = dialog.querySelector('video');
  let prepared;
  // Closing a dialog can restore both focus and hover to its opener.
  const requested = new WeakSet();
  let current;
  let opener;
  let fileUrl;
  let captionUrl;
  const poster = lesson => lesson.poster || 'assets/tutorials/' + lesson.id + '.jpg';

  // Give each playback attempt its own element. Old media events cannot update a new lesson.
  function resetPlayer() {
    prepared = null;
    const old = video;
    video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.hidden = true;
    old.replaceWith(video);
    old.pause();
    old.removeAttribute('src');
    old.replaceChildren();
    old.load();
    if (captionUrl) URL.revokeObjectURL(captionUrl);
    captionUrl = null;
    failure.hidden = true;
    trackError.hidden = true;
  }
  // Keep the metadata and first frame on the same element that receives the click.
  function prepareLesson(lesson) {
    const connection = navigator.connection;
    if (lesson.featured || !lesson.src || current || requested.has(lesson) || document.hidden ||
        connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType)) return;
    if (prepared) resetPlayer();
    requested.add(lesson);
    prepared = lesson;
    video.preload = 'metadata';
    video.src = lesson.src;
  }
  function playLesson() {
    const reuse = prepared === current && !video.error && !fileUrl;
    if (!reuse) resetPlayer();
    prepared = null;
    const player = video;
    const lesson = current;
    player.hidden = false;
    player.poster = poster(lesson);
    const draft = fileUrl && window.tutorialDraftCaptions?.[lesson.id];
    if (draft) captionUrl = URL.createObjectURL(new Blob([draft], { type: 'text/vtt;charset=utf-8' }));
    const subtitle = fileUrl ? captionUrl : lesson.captions;
    if (subtitle) {
      const track = document.createElement('track');
      track.kind = 'subtitles';
      track.label = '简体中文';
      track.srclang = 'zh-CN';
      track.default = true;
      track.onerror = () => { if (video === player) trackError.hidden = false; };
      track.src = subtitle;
      player.append(track);
      track.track.mode = 'showing';
    }
    player.onerror = () => {
      if (video !== player) return;
      const messages = {
        1: '视频加载已中止。',
        2: '网络连接中断，请检查网络后重试。',
        3: '视频解码失败，请检查文件是否完整。',
        4: '无法打开视频，请检查文件或视频格式。'
      };
      failure.querySelector('span').textContent = messages[player.error?.code] || '视频加载失败。';
      failure.hidden = false;
    };
    if (!reuse) player.src = fileUrl || lesson.src;
    player.play().catch(error => {
      if (video !== player || error.name === 'AbortError' || error.name === 'NotAllowedError') return;
      if (!player.error) {
        failure.querySelector('span').textContent = '播放失败，请重试。';
        failure.hidden = false;
      }
    });
  }
  function closePlayer() {
    resetPlayer();
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    fileUrl = null;
    filePicker.value = '';
    current = null;
    opener?.focus({ preventScroll: true });
    opener = null;
  }
  function openPlayer(lesson, button) {
    requested.add(lesson);
    current = lesson;
    opener = button;
    dialog.querySelector('#player-title').textContent = lesson.title;
    localControls.hidden = Boolean(lesson.src) || !local;
    dialog.querySelector('#caption-note').textContent = window.tutorialDraftCaptions?.[lesson.id]
      ? '试播时自动加载试录字幕，可在播放器中关闭。'
      : '仅在这台设备上播放。';
    dialog.showModal();
    if (lesson.src) playLesson();
    else dialog.querySelector('.choose').focus();
  }
  // The local file picker never sends a recording to a server.
  dialog.querySelector('.choose').onclick = () => filePicker.click();
  filePicker.onchange = () => {
    const file = filePicker.files[0];
    if (!file || !current || !local || current.src) return;
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    fileUrl = URL.createObjectURL(file);
    filePicker.value = '';
    playLesson();
  };
  dialog.querySelector('.retry').onclick = playLesson;
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => { if (!dialog.open) closePlayer(); });
  window.addEventListener('pagehide', () => {
    if (dialog.open) { dialog.close(); closePlayer(); }
    else if (prepared) resetPlayer();
  });

  function render() {
    document.querySelector('#local-review').hidden = !local;
    const icons = document.querySelector('#section-icons').content.children;
    const template = document.querySelector('#lesson').content;
    tutorialSections.forEach((group, index) => {
      const visible = group.lessons.filter(lesson => local || lesson.src);
      if (!visible.length) return;
      const section = document.createElement('section');
      const heading = document.createElement('h2');
      if (icons[index]) heading.append(icons[index].cloneNode(true));
      heading.append(group.title);
      const grid = document.createElement('div');
      grid.className = 'lesson-grid';
      visible.forEach(lesson => {
        const button = template.firstElementChild.cloneNode(true);
        const cover = button.querySelector('img');
        if (!list.querySelector('.lesson') && !grid.childElementCount) {
          cover.loading = 'eager';
          // Large featured recordings should load only on playback.
          if (!local && !lesson.featured) prepareLesson(lesson);
        }
        if (lesson.featured) {
          button.id = lesson.id;
          button.classList.add('featured');
          const tag = document.createElement('span');
          tag.className = 'lesson-badge';
          tag.textContent = lesson.featured;
          button.querySelector('.poster').append(tag);
          const summary = document.createElement('span');
          summary.className = 'lesson-summary';
          summary.textContent = lesson.summary;
          button.append(summary);
        }
        cover.src = poster(lesson);
        button.querySelector('.lesson-name').textContent = lesson.title;
        const time = button.querySelector('.runtime');
        time.textContent = lesson.src ? (lesson.duration || '') : '试播';
        time.hidden = !time.textContent;
        let hover;
        button.addEventListener('pointerenter', event => {
          if (event.pointerType === 'mouse') hover = setTimeout(() => prepareLesson(lesson), 120);
        });
        button.addEventListener('pointerleave', () => clearTimeout(hover));
        button.addEventListener('focus', () => {
          if (button.matches(':focus-visible')) prepareLesson(lesson);
        });
        button.addEventListener('click', () => {
          clearTimeout(hover);
          openPlayer(lesson, button);
        });
        grid.append(button);
        if (!local && lesson.featured && location.hash === '#' + lesson.id) {
          // Run after the button is connected so focus can return to it on close.
          queueMicrotask(() => openPlayer(lesson, button));
        }
      });
      section.append(heading, grid);
      list.append(section);
    });
  }
  if (local) {
    const captions = document.createElement('script');
    captions.src = 'assets/js/video-draft-captions.js';
    captions.onload = captions.onerror = render;
    document.head.append(captions);
  } else {
    render();
  }
})();
