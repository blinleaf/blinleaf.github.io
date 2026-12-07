// Clips play (muted, looped) only while on screen; the BibTeX block has a copy button; tabs pick the scene-graph episode; figures animate on first view.
(function () {
  // Figures wait in their start state (style.css, ".js .anim") only once this script runs, so a missing or stale
  // script leaves them complete instead of hidden.
  document.documentElement.classList.add('js');

  var clips = document.querySelectorAll('video[data-autoplay]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (v.preload === 'none') { v.preload = 'auto'; }
          var p = v.play(); if (p && p.catch) { p.catch(function () {}); }
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.35 });
    clips.forEach(function (v) { io.observe(v); });
  } else {
    clips.forEach(function (v) { v.preload = 'auto'; v.play(); });
  }

  var btn = document.getElementById('copy-bib');
  if (btn) {
    btn.addEventListener('click', function () {
      var text = document.getElementById('bibtex-text').innerText;
      var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (err) {} document.body.removeChild(t);
      }
    });
  }

  // Scene-graph player: the tabs swap the episode shown in one video.
  var player = document.getElementById('sg-player');
  if (player) {
    var video = document.getElementById('sg-video');
    player.querySelectorAll('.tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        player.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('on', t === tab); });
        video.poster = tab.dataset.poster;
        video.src = tab.dataset.src;
        var p = video.play(); if (p && p.catch) { p.catch(function () {}); }
      });
    });
  }

  // Animated figures start once, when 40% of the figure is on screen.
  var figs = document.querySelectorAll('.anim');
  if ('IntersectionObserver' in window) {
    var fo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('play'); fo.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    figs.forEach(function (f) { fo.observe(f); });
  } else {
    figs.forEach(function (f) { f.classList.add('play'); });
  }
})();

// The nav bar slides in once the header has scrolled off (style.css, ".nav-auto"), and out again at the top.
(function () {
  var nav = document.querySelector('.nav'), hero = document.getElementById('top'), queued = false;
  if (!nav || !hero) { return; }
  function update() { queued = false; nav.classList.toggle('shown', hero.getBoundingClientRect().bottom < 0); }
  window.addEventListener('scroll', function () {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();
