(function () {
  'use strict';
  var origin = 'https://prakashr.vercel.app';
  var preference = document.querySelector('.diary-theme-select');
  if (preference && window.diaryTheme) {
    preference.value = window.diaryTheme.get();
    preference.addEventListener('change', function () {
      window.diaryTheme.set(preference.value);
    });
  }

  function safeURL(value, base) {
    if (!value) return '';
    try {
      var url = new URL(value, base || origin);
      return url.protocol === 'https:' || url.origin === location.origin ? url.href : '';
    } catch (error) { return ''; }
  }

  function localDate() {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (part) { map[part.type] = part.value; });
    return map.year + '-' + map.month + '-' + map.day;
  }

  function formatDate(value) {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
    }).format(new Date(value + 'T00:00:00Z'));
  }

  function refreshMemory() {
    var template = document.getElementById('diary-memory-data');
    if (!template) return;
    var entries = Array.from(template.content.querySelectorAll('a[data-date]'));
    if (!entries.length) return;
    var today = localDate();
    var md = today.slice(5);
    var matches = [];
    entries.forEach(function (entry) {
      [entry.dataset.memoryDate, entry.dataset.date].filter(Boolean).forEach(function (date) {
        if (date < today && date.slice(5) === md) matches.push({ entry: entry, date: date });
      });
    });
    matches.sort(function (a, b) { return a.date.localeCompare(b.date); });
    var dayIndex = Math.floor(Date.parse(today + 'T00:00:00Z') / 86400000);
    var selected = matches.length
      ? matches[dayIndex % matches.length]
      : { entry: entries[dayIndex % entries.length], date: '' };
    if (!selected.date) selected.date = selected.entry.dataset.date;
    var years = Number(today.slice(0,4)) - Number(selected.date.slice(0,4));
    var label = matches.length ? 'On this day' : 'From the archive';
    document.querySelectorAll('[data-diary-memory]').forEach(function (card) {
      var link = card.querySelector('[data-memory-link]');
      var image = card.querySelector('[data-memory-image]');
      link.textContent = selected.entry.textContent;
      link.href = safeURL(selected.entry.getAttribute('href'), location.origin + '/');
      image.src = safeURL(selected.entry.dataset.image, location.origin + '/');
      image.onerror = function () {
        image.onerror = null;
        image.src = '/images/editorial/notebook.svg';
      };
      card.querySelector('[data-memory-label]').textContent = label;
      card.querySelector('[data-memory-date]').textContent = formatDate(selected.date) +
        (matches.length && years > 0 ? ' · ' + years + (years === 1 ? ' year ago' : ' years ago') : '');
      card.hidden = false;
    });
  }
  refreshMemory();

  function setStatus(value) {
    var mode = value && value.mode;
    var label = mode === 'online' ? 'Online' : mode === 'offline' ? 'Offline' :
      mode === 'custom' && typeof value.message === 'string' ? value.message : 'Status unavailable';
    document.querySelectorAll('[data-diary-status]').forEach(function (node) {
      node.textContent = label;
      node.dataset.mode = ['online', 'offline', 'custom'].indexOf(mode) >= 0 ? mode : 'unknown';
    });
  }

  function setCard(name, data) {
    var card = document.querySelector('[data-activity="' + name + '"]');
    if (!card) return;
    if (data.label) card.querySelector('[data-label]').textContent = data.label;
    card.querySelector('[data-title]').textContent = data.title || 'Not available';
    card.querySelector('[data-detail]').textContent = data.detail || '';
    if (data.url) {
      var href = safeURL(data.url);
      if (href) card.href = href;
    }
    card.dataset.playing = data.playing ? 'true' : 'false';
    var img = card.querySelector('img');
    var icon = card.querySelector('.diary-activity-media i');
    var image = safeURL(data.image);
    img.hidden = true;
    icon.hidden = false;
    if (image) {
      img.onload = function () { img.hidden = false; icon.hidden = true; };
      img.onerror = function () { img.hidden = true; icon.hidden = false; };
      img.src = image;
      if (img.complete && img.naturalWidth) { img.hidden = false; icon.hidden = true; }
    }
  }

  async function request(path, html) {
    var response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) throw new Error('Activity unavailable');
    return html ? response.text() : response.json();
  }

  var busy = false;
  var profileTime = 0;
  async function refresh() {
    if (busy || document.visibilityState === 'hidden') return;
    busy = true;
    try {
      var work = [
        request('/shared-activity/status').then(setStatus).catch(function () { setStatus(null); }),
        request('/shared-activity/music').then(function (result) {
          var track = result.track;
          if (!track) { setCard('music', {label: 'Music', title: 'No recent listening data', detail: 'Spotify'}); return; }
          setCard('music', {
            label: result.isPlaying ? 'Now playing' : 'Last played', title: track.name,
            detail: track.artist, url: track.url, image: track.image && track.image.url,
            playing: result.isPlaying
          });
        }).catch(function () { setCard('music', {title: 'Listening data unavailable', detail: 'Spotify'}); }),
        request('/shared-activity/movie').then(function (result) {
          var movie = result.movie;
          setCard('movie', movie ? {label: 'Last watched', title: movie.title, detail: movie.year ? String(movie.year) : 'Trakt', image: movie.poster, url: movie.url} : {title: 'No recent movie data', detail: 'Trakt'});
        }).catch(function () { setCard('movie', {title: 'Movie data unavailable', detail: 'Trakt'}); })
      ];
      if (Date.now() - profileTime > 300000) {
        work.push(request('/shared-activity/profile', true).then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var book = doc.querySelector('a[data-umami-event-book]');
          if (book) {
            var name = book.getAttribute('data-umami-event-book');
            var raw = book.getAttribute('title') || '';
            var author = raw.indexOf('" by ') >= 0 ? raw.split('" by ').pop() : 'Literal';
            var bookImg = book.querySelector('img');
            var state = book.getAttribute('data-umami-event') || 'Reading';
            setCard('book', {
              label: state, title: name, detail: author,
              url: safeURL(book.getAttribute('href')), image: bookImg && safeURL(bookImg.getAttribute('src'))
            });
          } else {
            setCard('book', {title: 'Reading data unavailable', detail: 'Literal'});
          }
          var photo = doc.querySelector('a[title="Instagram photos"]');
          if (photo) {
            var photoImg = photo.querySelector('img');
            setCard('photo', {title: 'Instagram', detail: '@prakashravichandrann', url: safeURL(photo.getAttribute('href')), image: photoImg && safeURL(photoImg.getAttribute('src'))});
          } else {
            setCard('photo', {title: 'Instagram', detail: '@prakashravichandrann'});
          }
          profileTime = Date.now();
        }).catch(function () {
          setCard('book', {title: 'Reading data unavailable', detail: 'Literal'});
          setCard('photo', {title: 'Instagram', detail: '@prakashravichandrann'});
        }));
      }
      await Promise.all(work);
    } finally { busy = false; }
  }
  refresh();
  window.setInterval(function () { refreshMemory(); refresh(); }, 60000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') { refreshMemory(); refresh(); }
  });
}());
