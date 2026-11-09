(function () {
  var buttons = document.querySelectorAll('[data-screen]');
  var screens = document.querySelectorAll('.screen');

  function show(id) {
    screens.forEach(function (s) {
      s.classList.toggle('is-active', s.id === 'screen-' + id);
    });
    buttons.forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-screen') === id);
    });
    window.scrollTo(0, 0);
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      show(b.getAttribute('data-screen'));
    });
  });

  var hash = window.location.hash.replace('#', '');
  show(hash || 'home');
})();
