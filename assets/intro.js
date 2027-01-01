(function () {
  var intro = document.getElementById('intro');
  // Show the intro once per visit
  try { if (sessionStorage.getItem('intro_seen')) { intro.remove(); return; } } catch (e) {}

  // Start the fly-in only when the pictures are ready
  var city = new Image();
  city.src = 'assets/city.webp';
  var pictures = [city].concat([].slice.call(intro.querySelectorAll('img')));
  Promise.all(pictures.map(function (p) { return p.decode(); })).catch(function () {}).then(function () {
    intro.classList.add('ready');
    // allow boarding once the bus has landed
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () { intro.classList.add('landed'); }, still ? 0 : 3000);
  });

  intro.addEventListener('click', function () {
    if (!intro.classList.contains('landed') || intro.classList.contains('go')) return;
    intro.classList.add('go');
    try { sessionStorage.setItem('intro_seen', '1'); } catch (e) {}
    setTimeout(function () { intro.remove(); }, 2700);
  });
})();
