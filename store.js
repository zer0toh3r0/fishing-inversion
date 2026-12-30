/* This page is static. No backend, tracking or external scripts. */
(() => {
  'use strict';
  const $ = (query, root = document) => root.querySelector(query);
  const all = (query, root = document) => [...root.querySelectorAll(query)];
  const page = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const player = $('#player');
  const film = $('#film');
  const stage = $('.stage');
  const gallery = $('#gallery');
  const still = $('#still');
  const scene = $('#scene');
  const thumbs = all('.thumb');
  const picture = $('#picture');
  const scrubbing = $('#scrub');
  const audio = $('#lake-audio');
  const ambience = $('#ambience');
  const menu = $('#menu-button');
  const nav = $('#nav');
  const toast = $('#toast');
  const modal = $('#share-modal');
  const address = $('#share-url');
  const copy = $('#copy');
  const status = (node, text) => {
    node.title = text;
    node.setAttribute('aria-label', text);
  };
  const icon = (node, id) => $('use', node).setAttribute('href', '#i-' + id);
  let toastTimer;
  function notify(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('present');
    toastTimer = setTimeout(() => toast.classList.remove('present'), 3700);
  }

  // The lean site translates the default Pages address into its latest Release URL.
  function releaseRepo() {
    const manual = page.dataset.repository.trim();
    if (manual) return /^[\w.-]+\/[\w.-]+$/.test(manual) ? manual : '';
    const match = location.hostname.match(/^([\w-]+)\.github\.io$/i);
    if (!match) return '';
    const path = location.pathname.split('/').filter(Boolean);
    const repository = path[0] && path[0] !== 'index.html' ? path[0] : location.hostname;
    return match[1] + '/' + repository;
  }
  function message(title, text, url = '') {
    $('#share-title').textContent = title;
    $('#share-note').textContent = text;
    $('#copybar').hidden = !url;
    address.value = url;
    copy.textContent = 'Copy link';
    modal.showModal();
    if (url) address.select();
  }
  if (page.dataset.download === 'release') {
    const repo = releaseRepo();
    for (const link of all('.download')) {
      if (repo) {
        link.href = 'https://github.com/' + repo + '/releases/latest/download/Fishing-Inversion-Windows.zip';
        link.removeAttribute('download');
      } else {
        link.href = '#download-info';
        link.removeAttribute('download');
        link.addEventListener('click', event => {
          event.preventDefault();
          message('Windows download', 'This preview uses a GitHub Release for the game. Publish the release and open the site on GitHub Pages to download it. For another host, set data-repository in index.html.');
        });
      }
    }
  }

  $('#share').addEventListener('click', () => {
    if (location.protocol === 'file:') {
      message('Share Fishing Inversion', 'This copy is on your computer. Once you publish the site, you can copy the public game link here.');
      return;
    }
    const url = new URL(location.pathname, location.origin);
    url.pathname = url.pathname.replace(/\/index\.html$/i, '/');
    message('Share Fishing Inversion', 'Send the game page to a fishing buddy.', url.href);
  });
  address.addEventListener('click', () => address.select());
  copy.addEventListener('click', async () => {
    address.select();
    try {
      await navigator.clipboard.writeText(address.value);
      copy.textContent = 'Copied!';
    } catch {
      address.focus();
      address.select();
      let done = false;
      try { done = document.execCommand('copy'); } catch { /* Leave the link selected. */ }
      if (done) copy.textContent = 'Copied!';
      else $('#share-note').textContent = 'Use your device’s Copy command on the selected link.';
    }
  });

  const heart = $('#wish');
  const key = 'fishing-inversion.wishlist';
  function paintHeart(on) {
    heart.setAttribute('aria-pressed', String(on));
    heart.setAttribute('aria-label', on ? 'Remove from wishlist' : 'Add to wishlist');
    heart.title = on ? 'Remove from this device’s wishlist' : 'Save on this device';
    $('span', heart).textContent = on ? 'On wishlist' : 'Add to wishlist';
  }
  try { paintHeart(localStorage.getItem(key) === '1'); } catch { paintHeart(false); }
  heart.addEventListener('click', () => {
    const on = heart.getAttribute('aria-pressed') !== 'true';
    paintHeart(on);
    try {
      if (on) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
      notify(on ? 'Added to your wishlist on this device.' : 'Removed from your wishlist.');
    } catch {
      notify(on ? 'Saved for this visit. Browser storage is off.' : 'Removed from your wishlist.');
    }
  });
  addEventListener('storage', event => {
    if (event.key === key || event.key === null) paintHeart(event.newValue === '1');
  });

  // Mobile navigation and current-section marker.
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    icon(menu, open ? 'close' : 'menu');
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target) && !nav.contains(event.target)) setMenu(false);
  });
  const sections = all('a', nav).map(link => [link,$(link.hash)]);
  let ticking = false;
  function activeSection() {
    let current = sections[0][0];
    const edge = Math.min(innerHeight * .3, 195);
    for (const [link,section] of sections) {
      if (section.getBoundingClientRect().top <= edge) current = link;
    }
    if (scrollY + innerHeight >= page.scrollHeight - 4) current = sections.at(-1)[0];
    for (const [link] of sections) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    ticking = false;
  }
  function trackSection() {
    if (!ticking) requestAnimationFrame(activeSection);
    ticking = true;
  }
  addEventListener('scroll', trackSection, {passive: true});
  addEventListener('load', trackSection);
  addEventListener('resize', trackSection);
  activeSection();

  // Lake ambience is opt-in. The trailer always has priority.
  let wantsAmbience = false;
  audio.volume = .43;
  function syncAmbience() {
    ambience.setAttribute('aria-pressed', String(wantsAmbience));
    if (wantsAmbience && film.paused && !document.hidden) {
      audio.play().catch(error => {
        if (error.name === 'AbortError') return;
        wantsAmbience = false;
        ambience.setAttribute('aria-pressed', 'false');
        notify('This browser couldn’t play the lake sounds.');
      });
    } else audio.pause();
  }
  ambience.addEventListener('click', () => {
    wantsAmbience = !wantsAmbience;
    if (wantsAmbience && !film.paused) film.pause();
    syncAmbience();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) film.pause();
    syncAmbience();
  });

  // Native playback is available when JavaScript is disabled.
  const play = $('#play');
  const mute = $('#mute');
  const full = $('#full');
  let hideTimer;
  const clock = seconds => Math.floor(seconds/60) + ':' + String(Math.floor(seconds%60)).padStart(2,'0');
  const length = () => Number.isFinite(film.duration) ? film.duration : 58.833333;
  const screenOn = () => document.fullscreenElement === player || !!film.webkitDisplayingFullscreen;
  function updateTime(value = film.currentTime) {
    const duration = length();
    const current = value >= duration - .04 ? Math.ceil(duration) : value;
    const elapsed = clock(current);
    const total = clock(Math.ceil(duration));
    $('#elapsed').textContent = elapsed;
    $('#duration').textContent = total;
    scrubbing.max = String(duration);
    scrubbing.value = String(value);
    scrubbing.style.setProperty('--position', (value / duration * 100) + '%');
    scrubbing.setAttribute('aria-valuetext', elapsed + ' of ' + total);
  }
  function wake() {
    player.classList.remove('idle');
    clearTimeout(hideTimer);
    if (!film.paused) hideTimer = setTimeout(() => player.classList.add('idle'), 2700);
  }
  function paintPlayer() {
    const running = !film.paused;
    player.classList.toggle('playing', running);
    icon(play, running ? 'pause' : 'play');
    status(play, running ? 'Pause' : 'Play');
    wake();
    syncAmbience();
  }
  function playbackError() {
    player.classList.add('unavailable');
    $('.video-fallback').hidden = false;
    film.controls = true;
  }
  function toggleFilm() {
    if (film.paused) {
      film.play().catch(error => {
        if (error.name !== 'AbortError') playbackError();
      });
    } else film.pause();
  }
  function sound() {
    film.muted = !film.muted;
    icon(mute, film.muted ? 'mute' : 'volume');
    status(mute, film.muted ? 'Unmute' : 'Mute');
  }
  async function toggleScreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (player.requestFullscreen && document.fullscreenEnabled) await player.requestFullscreen();
      else if (film.webkitEnterFullscreen) {
        if (film.readyState < 1) await film.play();
        film.webkitEnterFullscreen();
      } else window.open('assets/trailer.mp4','_blank','noopener');
    } catch { notify('Your browser blocked full screen.'); }
  }
  document.addEventListener('fullscreenchange', () => {
    status(full, screenOn() ? 'Exit full screen' : 'Full screen');
    icon(full, screenOn() ? 'unfull' : 'screen');
  });
  film.controls = false;
  player.classList.add('enhanced');
  $('.play-hero').addEventListener('click', toggleFilm);
  play.addEventListener('click', toggleFilm);
  film.addEventListener('click', toggleFilm);
  film.addEventListener('error', playbackError);
  $('source', film).addEventListener('error', playbackError);
  mute.addEventListener('click', sound);
  full.addEventListener('click', toggleScreen);
  film.addEventListener('dblclick', toggleScreen);
  player.addEventListener('mousemove', wake);
  player.addEventListener('pointerdown', wake);
  player.addEventListener('keydown', wake);
  for (const event of ['play','pause','ended']) film.addEventListener(event, paintPlayer);
  for (const event of ['timeupdate','loadedmetadata','seeked','ended']) {
    film.addEventListener(event, () => updateTime());
  }
  function seek(t) {
    const value = Math.min(length(), Math.max(t, 0));
    if (film.readyState === 0 && film.networkState !== 2) {
      film.preload = 'metadata';
      film.load();
    }
    film.currentTime = value;
    updateTime(value);
    wake();
  }
  scrubbing.addEventListener('input', () => seek(Number(scrubbing.value)));

  // One gallery index is shared by the inline player and screenshot viewer.
  let index = 0;
  const strip = $('.thumbs');
  function showCurrentThumb(smooth = true) {
    const item = thumbs[index].getBoundingClientRect();
    const area = strip.getBoundingClientRect();
    if (item.left < area.left - 1 || item.right > area.right + 1) {
      strip.scrollBy({
        left: item.left < area.left ? item.left - area.left : item.right - area.right,
        behavior: smooth && !reduced.matches ? 'smooth' : 'instant'
      });
    }
  }
  function showMedia(next) {
    const first = picture.open ? 1 : 0;
    const count = thumbs.length - first;
    index = (next - first + count) % count + first;
    if (index) film.pause();
    player.hidden = index !== 0;
    still.hidden = index === 0;
    const thumb = thumbs[index];
    const label = thumb.getAttribute('aria-label');
    const frame = $('img',thumb);
    if (index) {
      scene.src = frame.dataset.full;
      scene.alt = frame.alt;
      status(still, 'Enlarge screenshot • ' + label);
      if (picture.open) {
        $('#big-image').src = frame.dataset.full;
        $('#big-image').alt = frame.alt;
        $('#caption').textContent = label + '  ·  ' + index + ' / ' + (thumbs.length - 1);
      }
    }
    for (const item of thumbs) {
      if (item === thumb) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    }
    $('#gallery-status').textContent = label;
    showCurrentThumb();
  }
  thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => showMedia(i)));
  all('[data-step]').forEach(button => button.addEventListener('click', () => showMedia(index + Number(button.dataset.step))));
  addEventListener('resize', () => showCurrentThumb(false));
  still.addEventListener('click', () => {
    picture.showModal();
    showMedia(index);
  });
  function swipe(node) {
    let point;
    node.addEventListener('touchstart', event => {
      if (event.target.closest('.controls') || event.touches.length !== 1 || screenOn()) {
        point = null;
        return;
      }
      const touch = event.touches[0];
      point = {x: touch.clientX, y: touch.clientY, time: event.timeStamp};
    }, {passive: true});
    node.addEventListener('touchmove', event => {
      if (!point || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dx = Math.abs(touch.clientX - point.x);
      const dy = Math.abs(touch.clientY - point.y);
      if (event.cancelable && dx > 6 && dx > 2 * dy) event.preventDefault();
    }, {passive: false});
    node.addEventListener('touchcancel', () => { point = null; });
    node.addEventListener('touchend', event => {
      if (!point) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - point.x;
      const dy = end.clientY - point.y;
      if (Math.abs(dx) > 46 && Math.abs(dx) > 2 * Math.abs(dy)) {
        if (event.cancelable) event.preventDefault();
        showMedia(index + (dx < 0 ? 1 : -1));
      } else if (node === stage && event.cancelable && Math.hypot(dx, dy) < 10 && event.timeStamp - point.time < 500) {
        // A fresh tap can arrive while a swipe is still decelerating.
        event.preventDefault();
        if (!still.hidden) still.click();
        else if (!player.classList.contains('unavailable')) toggleFilm();
        else $('.video-fallback').click();
      }
      point = null;
    }, {passive: false});
  }
  swipe(stage);
  swipe($('#big-image'));

  // Album notes and angler descriptions come from the game.
  const cards = [
    ['golden', 'Morris', 'Golden bream', 'Three regulars have gone missing near the red boathouse.', 'Always buys the first round. Never blinks in a photo.'],
    ['copper', 'Basil', 'Largemouth bass', 'The mill hasn’t run in years. Its sails still turn at feeding time.', 'Keeps a second hook in his hat for emergencies.'],
    ['snow', 'Mabel', 'Blue catfish', 'Three passengers got off the express. Nobody saw them reach shore.', 'Her whiskers can feel a heartbeat through the ice.'],
    ['midnight', 'Ember', 'Deep-sea anglerfish', 'The lighthouse keeper left her lamp on for someone beneath the pier.', 'Nobody remembers inviting her. Nobody asks her to leave.']
  ];
  const spot = $('#spot');
  const locations = all('.location');
  let lake = 0;
  function showLake(id) {
    lake = (id + cards.length) % cards.length;
    const [image, name, species, note, blurb] = cards[lake];
    const field = $('.place',locations[lake]);
    const title = field.lastChild.textContent;
    $('#lake-photo').src = 'assets/' + image + '.webp';
    $('#lake-photo').alt = name + ' with a fishing buddy at ' + title;
    $('#lake-title').textContent = title;
    $('#lake-number').textContent = field.firstChild.textContent;
    $('#lake-note').textContent = note;
    $('#lake-angler').textContent = name;
    $('#lake-species').textContent = species;
    $('#lake-quote').textContent = blurb;
    $('#lake-gate').textContent = lake ? 'Unlock with ' + (lake * 3) + ' photos' : 'Starting lake';
    if (!spot.open) spot.showModal();
    spot.scrollTop = 0;
  }
  locations.forEach((button,id) => button.addEventListener('click', () => showLake(id)));
  $('#lake-next').addEventListener('click', () => showLake(lake + 1));

  for (const dialog of all('dialog')) {
    $('.close',dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || modal.open) return;
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
    const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    if (spot.open) {
      if (direction) {
        event.preventDefault();
        showLake(lake + direction);
      }
      return;
    }
    if (!picture.open && !gallery.contains(event.target) && !screenOn()) return;
    if (event.target === scrubbing) return;
    if (direction) {
      event.preventDefault();
      if (screenOn() || (!film.paused && player.contains(event.target))) {
        seek(film.currentTime + 5 * direction);
      } else {
        const onThumb = event.target.closest('.thumb');
        const inStage = stage.contains(event.target);
        showMedia(index + direction);
        if (onThumb) thumbs[index].focus({preventScroll: true});
        else if (inStage) (index === 0 ? play : still).focus({preventScroll: true});
      }
    } else if (!index && (screenOn() || player.contains(event.target))) {
      if (event.key.toLowerCase() === 'm') sound();
      if (event.key.toLowerCase() === 'f') toggleScreen();
      if (event.code === 'Space' && !event.target.closest('button')) {
        event.preventDefault();
        toggleFilm();
      }
    }
  });
})();
