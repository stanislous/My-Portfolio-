;(function () {
  'use strict';

  var container = document.getElementById('medium-latest-posts');
  var status = document.getElementById('medium-feed-status');

  if (!container) {
    return;
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function (character) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[character];
    });
  }

  function dateParts(value) {
    var date = new Date(value);
    return {
      day: date.toLocaleDateString('en', { day: '2-digit' }),
      month: date.toLocaleDateString('en', { month: 'short' }),
      year: date.toLocaleDateString('en', { year: 'numeric' })
    };
  }

  function card(post, featured) {
    var date = dateParts(post.publishedAt);
    var className = featured ? 'medium-feed-card medium-featured' : 'medium-feed-card';

    return '<article class="single-news ' + className + '">' +
      '<div class="news-head">' +
        '<div class="news-date"><span>' + escapeHtml(date.day) + '</span><span>' + escapeHtml(date.month) + '</span><span>' + escapeHtml(date.year) + '</span></div>' +
        '<img src="' + escapeHtml(post.image || 'images/async-programming.png') + '" alt="' + escapeHtml(post.title) + '">' +
      '</div>' +
      '<div class="news-body">' +
        '<span class="medium-label">LATEST ON MEDIUM</span>' +
        '<h2><a href="' + escapeHtml(post.link) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(post.title) + '</a></h2>' +
        '<p>' + escapeHtml(post.description) + '</p>' +
        '<a href="' + escapeHtml(post.link) + '" class="btn" target="_blank" rel="noopener noreferrer">Read More <i class="fa fa-angle-double-right"></i></a>' +
      '</div>' +
    '</article>';
  }

  function render(posts) {
    if (!posts.length) {
      return;
    }

    var latest = posts[0];
    var related = posts.slice(1, 10);

    container.innerHTML =
      '<div class="medium-featured-column">' + card(latest, true) + '</div>' +
      '<div class="medium-article-grid">' + related.map(function (post) {
        return card(post, false);
      }).join('') + '</div>';

    if (status) {
      status.style.display = 'none';
    }
  }

  fetch('data/medium-posts.json', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) {
        throw new Error('Medium feed data is unavailable');
      }
      return response.json();
    })
    .then(render)
    .catch(function () {
      if (status) {
        status.innerHTML = 'Unable to load the latest posts. <a href="https://medium.com/@stanislousvanderputt" target="_blank" rel="noopener noreferrer">View all posts on Medium</a>.';
      }
    });
}());
