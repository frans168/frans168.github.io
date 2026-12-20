(function () {
  'use strict';

  // Product detail: switch main image from thumbnails when present
  var thumbs = document.querySelectorAll('[data-src][data-target]');
  Array.prototype.forEach.call(thumbs, function (el) {
    el.addEventListener('click', function () {
      var target = document.querySelector(el.getAttribute('data-target'));
      if (target && target.tagName === 'IMG') {
        target.src = el.getAttribute('data-src');
      }
    });
  });

  // Keep the active category visible inside the scrollable sidebar tree
  var sideList = document.querySelector('.catalog-side__list--tree');
  var activeSide = sideList && sideList.querySelector('.catalog-side__item.is-active');
  if (sideList && activeSide) {
    var listRect = sideList.getBoundingClientRect();
    var activeRect = activeSide.getBoundingClientRect();
    var offset = activeRect.top - listRect.top;
    if (offset < 0 || offset > sideList.clientHeight - 48) {
      sideList.scrollTop += offset - 48;
    }
  }

  var searchRoot = document.querySelector('.catalog-search');
  var input = document.getElementById('catalog-search');
  var list = document.getElementById('catalog-list');
  var pager = document.getElementById('catalog-pagination');
  var results = document.getElementById('catalog-results');
  var count = document.getElementById('catalog-count');
  if (!searchRoot || !input || !list || !results || !count) return;

  var indexUrl = searchRoot.getAttribute('data-index') || '/search/index.json';
  var items = null;
  var loading = false;
  var pendingValue = null;
  var MAX = 50;

  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ESC[c];
    });
  }

  var ICON_TG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6 18.7 19.3c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.3 12.8 1.6 11.3c-1-.3-1-1 .2-1.5L20.5 3.2c.8-.3 1.6.2 1.4 1.4z"/></svg>';
  var ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1-.4-.1-.9-.3-1.5-.6-2.7-1.2-4.4-3.9-4.6-4.1-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9 1-2.2.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5.2.6.8 1.9.8 2.1.1.2.1.4 0 .6l-.4.5c-.1.2-.3.4-.1.7.1.3.6 1.2 1.4 1.9 1 .9 1.8 1.2 2 1.3.2.1.4.1.6-.1.1-.2.7-.8.9-1.1.2-.3.4-.2.6-.1.2.1 1.5.7 1.8.9.3.1.5.2.5.3.1.1.1.6-.1 1.1z"/></svg>';

  function haystack(item) {
    return [item.t, item.s, item.c, item.m].join(' ').toLowerCase();
  }

  function chip(className, label, url) {
    if (!label) return '';
    var text = esc(label);
    if (url) {
      return '<a class="' + className + '" href="' + esc(url) + '">' + text + '</a>';
    }
    return '<span class="' + className + '">' + text + '</span>';
  }

  function card(item) {
    var title = esc(item.t);
    var url = esc(item.u);
    var media = item.i
      ? '<img src="' + esc(item.i) + '" alt="' + title + '" loading="lazy" width="480" height="360">'
      : '<span class="catalog-card__placeholder">' + esc(String(item.t || '?').charAt(0)) + '</span>';

    var chips = chip('catalog-chip', item.c, item.cu) +
      chip('catalog-chip catalog-chip--supplier', item.m, item.mu);

    var msg = encodeURIComponent('Hi, I\'m interested in "' + item.t + '"');
    var actions = '';
    if (item.tg) {
      actions += '<a class="catalog-contact catalog-contact--telegram" href="https://t.me/' + encodeURIComponent(item.tg) + '?text=' + msg + '" target="_blank" rel="noopener noreferrer" aria-label="Contact via Telegram" title="Telegram">' + ICON_TG + '</a>';
    }
    if (item.wa) {
      actions += '<a class="catalog-contact catalog-contact--whatsapp" href="https://wa.me/' + encodeURIComponent(item.wa) + '?text=' + msg + '" target="_blank" rel="noopener noreferrer" aria-label="Contact via WhatsApp" title="WhatsApp">' + ICON_WA + '</a>';
    }

    return '<article class="catalog-card">' +
      '<a class="catalog-card__media" href="' + url + '" tabindex="-1" aria-hidden="true">' + media + '</a>' +
      '<div class="catalog-card__body">' +
        '<h2 class="catalog-card__title"><a href="' + url + '">' + title + '</a></h2>' +
        (item.s ? '<p class="catalog-card__summary">' + esc(item.s) + '</p>' : '') +
        (chips ? '<div class="catalog-card__chips">' + chips + '</div>' : '') +
        (actions ? '<div class="catalog-card__actions">' + actions + '</div>' : '') +
      '</div>' +
    '</article>';
  }

  function filter(value) {
    var terms = value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return null;
    return items.filter(function (item) {
      var hay = haystack(item);
      return terms.every(function (term) {
        return hay.indexOf(term) !== -1;
      });
    });
  }

  function restore() {
    results.hidden = true;
    results.innerHTML = '';
    count.hidden = true;
    count.textContent = '';
    list.hidden = false;
    if (pager) pager.hidden = false;
  }

  function render(value) {
    if (!items) {
      if (loading && value) {
        pendingValue = value;
      }
      return;
    }
    var matched = filter(value);
    if (matched === null) {
      restore();
      return;
    }
    var shown = matched.slice(0, MAX);
    results.innerHTML = shown.map(card).join('');
    var label = matched.length + ' result' + (matched.length === 1 ? '' : 's');
    if (matched.length > MAX) {
      label += ' (showing first ' + MAX + ', keep typing to narrow down)';
    }
    count.textContent = label;
    results.hidden = false;
    count.hidden = false;
    list.hidden = true;
    if (pager) pager.hidden = true;
  }

  function syncUrl(value) {
    if (!window.history || !window.history.replaceState) return;
    try {
      var url = new URL(window.location.href);
      if (value) {
        url.searchParams.set('q', value);
      } else {
        url.searchParams.delete('q');
      }
      window.history.replaceState(null, '', url.toString());
    } catch (e) {
      /* ignore */
    }
  }

  function loadIndex() {
    if (items || loading) return;
    loading = true;
    fetch(indexUrl, { credentials: 'same-origin' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        items = data && Array.isArray(data.items) ? data.items : [];
        loading = false;
        var value = pendingValue !== null ? pendingValue : input.value.trim();
        pendingValue = null;
        if (value) render(value);
      })
      .catch(function () {
        loading = false;
        if (pendingValue !== null) {
          count.textContent = 'Search is temporarily unavailable. Please browse the categories or try again.';
          count.hidden = false;
        }
      });
  }

  function handleInput() {
    var value = input.value.trim();
    loadIndex();
    render(value);
    syncUrl(value);
  }

  input.addEventListener('focus', loadIndex);
  input.addEventListener('input', handleInput);

  // Support ?q= search URLs
  try {
    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q');
    if (initial) {
      input.value = initial;
      pendingValue = initial.trim();
      loadIndex();
    }
  } catch (e) {
    /* ignore */
  }
})();
