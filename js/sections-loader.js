;(function () {
  'use strict';

  var sectionNames = ['home', 'about', 'experience', 'writing', 'projects', 'footer'];

  Promise.all(sectionNames.map(function (name) {
    return fetch('sections/' + name + '.html')
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Unable to load section: ' + name);
        }
        return response.text();
      })
      .then(function (html) {
        var target = document.querySelector('[data-section-target="' + name + '"]');
        if (target) {
          target.outerHTML = html;
        }
      });
  })).then(function () {
    document.dispatchEvent(new CustomEvent('portfolio:loaded'));
  }).catch(function (error) {
    console.error(error);
  });
}());
