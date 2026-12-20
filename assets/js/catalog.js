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
  var prepared = null;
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

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  function prepare(item, order) {
    var mpn = item.p || String(item.t || '').split(/\s+/)[0] || '';
    var mpnText = String(mpn).toLowerCase();
    var titleText = String(item.t == null ? '' : item.t).toLowerCase();
    return {
      item: item,
      order: order,
      mpnNorm: norm(mpnText),
      titleNorm: norm(titleText),
      allNorm: [norm(mpnText), norm(titleText), norm(item.s), norm(item.c), norm(item.m)].join(' '),
      rawHay: [mpnText, titleText, String(item.s || ''), String(item.c || ''), String(item.m || '')].join(' ').toLowerCase()
    };
  }

  function isSubsequence(needle, haystack) {
    var pos = 0;
    for (var i = 0; i < haystack.length && pos < needle.length; i++) {
      if (haystack.charAt(i) === needle.charAt(pos)) pos++;
    }
    return pos === needle.length;
  }

  function scoreMatch(rec, rawQuery, terms, qNorm) {
    if (!qNorm) {
      return rec.rawHay.indexOf(rawQuery) !== -1 ? 10 : -1;
    }
    if (rec.mpnNorm) {
      if (rec.mpnNorm === qNorm) return 1000;
      if (rec.mpnNorm.indexOf(qNorm) === 0) return 800;
      if (rec.mpnNorm.indexOf(qNorm) !== -1) return 600;
      if (qNorm.length >= 3 && isSubsequence(qNorm, rec.mpnNorm)) return 400;
    }
    for (var i = 0; i < terms.length; i++) {
      var term = terms[i];
      var normalizedTerm = norm(term) || term;
      if (rec.allNorm.indexOf(normalizedTerm) === -1 && rec.rawHay.indexOf(term) === -1) {
        return -1;
      }
    }
    return rec.titleNorm.indexOf(qNorm) !== -1 ? 250 : 150;
  }

  function filter(value) {
    if (!prepared) return null;
    var rawQuery = value.trim().toLowerCase();
    if (!rawQuery) return null;
    var terms = rawQuery.split(/\s+/).filter(Boolean);
    var qNorm = norm(rawQuery);
    var matches = [];
    for (var i = 0; i < prepared.length; i++) {
      var rec = prepared[i];
      var score = scoreMatch(rec, rawQuery, terms, qNorm);
      if (score >= 0) matches.push({ rec: rec, score: score });
    }
    var hasContiguousMpnMatch = matches.some(function (match) {
      return match.score >= 600;
    });
    if (hasContiguousMpnMatch) {
      matches = matches.filter(function (match) {
        return match.score >= 600;
      });
    }
    matches.sort(function (a, b) {
      if (a.score !== b.score) return b.score - a.score;
      if (a.rec.mpnNorm.length !== b.rec.mpnNorm.length) return a.rec.mpnNorm.length - b.rec.mpnNorm.length;
      return a.rec.order - b.rec.order;
    });
    return matches.map(function (match) {
      return match.rec.item;
    });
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
      if (loading) {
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
    var label;
    if (!matched.length) {
      label = 'No products found. Try a shorter or partial part number.';
    } else {
      label = matched.length + ' result' + (matched.length === 1 ? '' : 's');
      if (matched.length > MAX) {
        label += ' (showing first ' + MAX + ', keep typing to narrow down)';
      }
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
        prepared = items.map(prepare);
        loading = false;
        var value = pendingValue;
        pendingValue = null;
        if (value !== null) {
          if (value) render(value);
          else restore();
        }
      })
      .catch(function () {
        loading = false;
        if (input.value.trim()) {
          count.textContent = 'Search is temporarily unavailable. Please browse the categories or try again.';
          count.hidden = false;
        }
      });
  }

  function runSearch() {
    var value = input.value.trim();
    loadIndex();
    render(value);
    syncUrl(value);
  }

  input.addEventListener('focus', loadIndex);
  input.addEventListener('input', function () {
    if (!input.value.trim()) {
      render('');
      syncUrl('');
    }
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.keyCode === 13) {
      e.preventDefault();
      runSearch();
    }
  });
  var searchForm = searchRoot.querySelector('form');
  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      runSearch();
    });
  }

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
