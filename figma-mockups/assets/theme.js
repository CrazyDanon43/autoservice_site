(function () {
  var key = 'danonservice.html.theme';
  var saved = localStorage.getItem(key);
  if (saved) document.documentElement.setAttribute('data-theme', saved);

  var buttons = document.querySelectorAll('[data-theme-toggle]');
  buttons.forEach(function (btn) {
    if (document.documentElement.getAttribute('data-theme') === 'dark') {
      btn.textContent = 'Светлая тема';
    }
    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(key, next);
      btn.textContent = next === 'dark' ? 'Светлая тема' : 'Тёмная тема';
    });
  });
})();
