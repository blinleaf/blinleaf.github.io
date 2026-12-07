// SpaVLA post (_posts/2026-12-06-spavla.html): clips play (muted, looped) only while on screen; tabs pick the
// scene-graph episode; charts animate on first view. Code copying and image zoom come from the blog template.
(function () {
  // Charts wait in their start state (spavla.css, ".sp-js .sp-anim") only once this script runs, so a missing or
  // stale script leaves them complete instead of hidden.
  document.documentElement.classList.add('sp-js');

  var clips = document.querySelectorAll('.spavla video[data-autoplay]');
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

  // Scene-graph player: the tabs swap the episode shown in one video.
  var player = document.getElementById('sg-player');
  if (player) {
    var video = document.getElementById('sg-video');
    player.querySelectorAll('.sp-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        player.querySelectorAll('.sp-tab').forEach(function (t) { t.classList.toggle('sp-on', t === tab); });
        video.poster = tab.dataset.poster;
        video.src = tab.dataset.src;
        var p = video.play(); if (p && p.catch) { p.catch(function () {}); }
      });
    });
  }

  // Animated charts start once, when 40% of the chart is on screen.
  var figs = document.querySelectorAll('.spavla .sp-anim');
  if ('IntersectionObserver' in window) {
    var fo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('sp-play'); fo.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    figs.forEach(function (f) { fo.observe(f); });
  } else {
    figs.forEach(function (f) { f.classList.add('sp-play'); });
  }
})();
