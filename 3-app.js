/* Descent: scroll drives the background depth ramp, the depth gauge,
   creature drift and section reveals. Everything degrades to a static,
   fully readable page without JS (per-zone fallback colours in CSS). */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- reveal on entering the viewport -------------------------------------
  var revealEls = document.querySelectorAll('.hero, .zone-inner');
  revealEls.forEach(function (el) { el.setAttribute('data-reveal', ''); });
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // ---- depth ramp ------------------------------------------------------------
  // One boundary colour per section edge; the wash deepens as you scroll.
  // Every stop keeps body text (near-white) at 4.5:1 or better.
  var STOPS = ['#2f6f97', '#2a6488', '#1e4d6e', '#12395a', '#0a2440', '#050f1e', '#02070f'];
  var TEXT = '#eef6fa';

  // Zone depth ranges in metres: hero, then the five zones, then the floor.
  var DEPTHS = [[0, 0], [0, 200], [200, 1000], [1000, 4000], [4000, 6000], [6000, 10935], [10935, 10935]];

  var sections = Array.prototype.slice.call(
    document.querySelectorAll('.hero, .zone, .floor')
  );
  var gaugeDepth = document.getElementById('gaugeDepth');
  var gaugeFill = document.getElementById('gaugeFill');

  function hexToRgb(h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  var stops = STOPS.map(hexToRgb);

  function lerp(a, b, t) { return a + (b - a) * t; }

  function colourAt(t) {
    // t: 0 at top of hero, 1 at bottom of the floor section
    var scaled = t * (stops.length - 1);
    var i = Math.min(Math.floor(scaled), stops.length - 2);
    var f = scaled - i;
    var c = stops[i].map(function (v, k) { return Math.round(lerp(v, stops[i + 1][k], f)); });
    return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
  }

  var ranges = null;
  function measure() {
    var y = window.scrollY;
    ranges = sections.map(function (s) {
      var top = s.offsetTop;
      return { top: top, bottom: top + s.offsetHeight - window.innerHeight };
    });
    // first section starts at scroll 0; clamp degenerate ranges
    ranges.forEach(function (r) { if (r.bottom <= r.top) r.bottom = r.top + 1; });
    window.scrollTo(0, y);
  }

  var current = -1; // smoothed progress for the wash and gauge
  function frame() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var target = max > 0 ? window.scrollY / max : 0;
    if (current < 0) current = target;
    current = reduced ? target : lerp(current, target, 0.12);
    if (Math.abs(current - target) < 0.0004) current = target;

    document.body.style.backgroundColor = colourAt(current);
    document.body.style.color = TEXT;

    // depth: which section is the reader inside, and how far through it?
    var depth = 0;
    for (var i = 0; i < ranges.length; i++) {
      var r = ranges[i];
      var mid = window.scrollY;
      if (mid < r.bottom || i === ranges.length - 1) {
        var f = Math.min(Math.max((mid - r.top) / (r.bottom - r.top), 0), 1);
        depth = lerp(DEPTHS[i][0], DEPTHS[i][1], f);
        break;
      }
    }
    gaugeDepth.textContent = Math.round(depth).toLocaleString('en-GB') + ' m';
    gaugeFill.style.transform = 'scaleY(' + current.toFixed(4) + ')';

    // creature drift, a quiet parallax tied to scroll position
    if (!reduced) {
      document.querySelectorAll('.creature').forEach(function (c) {
        var box = c.getBoundingClientRect();
        var offset = (box.top + box.height / 2 - window.innerHeight / 2);
        var drift = parseFloat(c.style.getPropertyValue('--drift') || '0.2');
        c.style.transform = 'translateY(' + (offset * drift * -0.12).toFixed(1) + 'px)';
      });
    }
    requestAnimationFrame(frame);
  }

  measure();
  window.addEventListener('resize', measure);
  requestAnimationFrame(frame);
})();
