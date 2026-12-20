(function () {
  'use strict';

  // Product detail: switch main image from thumbnails
  var thumbs = document.querySelectorAll('[data-src][data-target]');
  Array.prototype.forEach.call(thumbs, function (el) {
    el.addEventListener('click', function () {
      var target = document.querySelector(el.getAttribute('data-target'));
      if (target && target.tagName === 'IMG') {
        target.src = el.getAttribute('data-src');
      }
    });
  });

  var input = document.getElementById('catalog-search');
  var indexEl = document.getElementById('catalog-index');
  var list = document.getElementById('catalog-list');
  var pager = document.getElementById('catalog-pagination');
  var results = document.getElementById('catalog-results');
  var count = document.getElementById('catalog-count');
  if (!input || !indexEl || !list || !results || !count) return;

  var data;
  try {
    data = JSON.parse(indexEl.textContent);
  } catch (e) {
    return;
  }
  var items = data && Array.isArray(data.items) ? data.items : [];
  var contact = data && data.contact ? data.contact : {};

  input.hidden = false;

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

  function quote(s) {
    return '"' + String(s == null ? '' : s).replace(/[\\"]/g, '\\$&') + '"';
  }

  function card(item) {
    var title = esc(item.t);
    var url = esc(item.u);
    var media = item.i
      ? '<img src="' + esc(item.i) + '" alt="' + title + '" loading="lazy" width="480" height="360">'
      : '<span class="catalog-card__placeholder">' + esc(String(item.t || '?').charAt(0)) + '</span>';

    var chips = '';
    if (item.c) {
      chips += '<span class="catalog-chip">' + esc(String(item.c).split(', ')[0]) + '</span>';
    }
    if (item.m) {
      chips += '<span class="catalog-chip catalog-chip--supplier">' + esc(String(item.m).split(', ')[0]) + '</span>';
    }

    var msg = encodeURIComponent('Hi, I\'m interested in ' + quote(item.t) + ' — ' + item.u);
    var actions = '';
    if (contact.telegram) {
      actions += '<a class="catalog-contact catalog-contact--telegram" href="https://t.me/' + encodeURIComponent(contact.telegram) + '?text=' + msg + '" target="_blank" rel="noopener noreferrer" aria-label="Contact via Telegram" title="Telegram">' + ICON_TG + '</a>';
    }
    if (contact.whatsapp) {
      actions += '<a class="catalog-contact catalog-contact--whatsapp" href="https://wa.me/' + encodeURIComponent(contact.whatsapp) + '?text=' + msg + '" target="_blank" rel="noopener noreferrer" aria-label="Contact via WhatsApp" title="WhatsApp">' + ICON_WA + '</a>';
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

  input.addEventListener('input', function () {
    render(input.value.trim());
  });
})();
