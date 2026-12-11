(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveal on scroll ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 80 + 'ms';
      io.observe(el);
    });
    var sweep = function () {
      var h = window.innerHeight;
      items.forEach(function (el) {
        if (!el.classList.contains('in') && el.getBoundingClientRect().top < h) el.classList.add('in');
      });
    };
    window.addEventListener('scroll', sweep, { passive: true });
    window.addEventListener('load', sweep);
    setTimeout(sweep, 300);
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Count-up numbers ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (reduce) { el.textContent = target; return; }
    var start = null, dur = 1600;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* ---------- Phone screen carousel ---------- */
  var shots = Array.prototype.slice.call(document.querySelectorAll('#screens img'));
  var pdots = Array.prototype.slice.call(document.querySelectorAll('#phone-dots button'));
  var cur = 0, ptimer = null;
  function showShot(i) {
    cur = i;
    shots.forEach(function (s, j) { s.classList.toggle('on', j === i); });
    pdots.forEach(function (d, j) { d.setAttribute('aria-current', j === i ? 'true' : 'false'); });
  }
  function startShots() {
    if (ptimer) clearInterval(ptimer);
    if (!reduce && shots.length > 1) ptimer = setInterval(function () { showShot((cur + 1) % shots.length); }, 4500);
  }
  pdots.forEach(function (d, i) { d.addEventListener('click', function () { showShot(i); startShots(); }); });
  startShots();

  /* ---------- Rising embers in the hero ---------- */
  var cv = document.getElementById('embers');
  if (cv && cv.getContext && !reduce) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), parts = [], running = true, raf = null;
    function size() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(initial) {
      return {
        x: Math.random() * W,
        y: initial ? Math.random() * H : H + 10,
        r: 0.6 + Math.random() * 1.8,
        vy: 0.25 + Math.random() * 0.6,
        vx: -0.15 + Math.random() * 0.3,
        a: 0.25 + Math.random() * 0.6,
        tw: Math.random() * Math.PI * 2
      };
    }
    size();
    var n = Math.round(Math.min(70, W / 18));
    for (var i = 0; i < n; i++) parts.push(spawn(true));
    window.addEventListener('resize', size);
    function frame() {
      ctx.clearRect(0, 0, W, H);
      for (var k = 0; k < parts.length; k++) {
        var p = parts[k];
        p.y -= p.vy; p.x += p.vx + Math.sin(p.tw) * 0.2; p.tw += 0.03;
        if (p.y < -10) parts[k] = p = spawn(false);
        var glow = p.a * (0.6 + 0.4 * Math.sin(p.tw * 2));
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,205,120,' + glow.toFixed(3) + ')';
        ctx.shadowColor = 'rgba(255,180,80,.9)';
        ctx.shadowBlur = 8;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (running) raf = requestAnimationFrame(frame);
    }
    frame();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        var vis = e[0].isIntersecting;
        if (vis && !running) { running = true; frame(); }
        if (!vis) { running = false; if (raf) cancelAnimationFrame(raf); }
      }).observe(cv);
    }
  }

  /* ---------- Rotating verses (NKJV) ---------- */
  var verses = [
    ['For as he thinks in his heart, so is he.', 'Proverbs 23:7'],
    ['Do not be conformed to this world, but be transformed by the renewing of your mind.', 'Romans 12:2'],
    ['The word is near you, in your mouth and in your heart.', 'Romans 10:8'],
    ['We also believe and therefore speak.', '2 Corinthians 4:13'],
    ['Let us hold fast the confession of our hope without wavering, for He who promised is faithful.', 'Hebrews 10:23'],
    ['This Book of the Law shall not depart from your mouth, but you shall meditate in it day and night.', 'Joshua 1:8']
  ];
  var box = document.getElementById('verse');
  var text = document.getElementById('verse-text');
  var ref = document.getElementById('verse-ref');
  var dots = document.getElementById('verse-dots');
  if (!box || !text) return;
  var idx = 0, timer = null;
  var buttons = verses.map(function (v, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Show ' + v[1]);
    b.addEventListener('click', function () { show(i); restart(); });
    dots.appendChild(b);
    return b;
  });
  function paint(i) {
    text.textContent = verses[i][0];
    ref.textContent = verses[i][1] + ' (NKJV)';
    buttons.forEach(function (b, j) { b.setAttribute('aria-current', j === i ? 'true' : 'false'); });
  }
  function show(i) {
    idx = i;
    if (reduce) { paint(i); return; }
    box.classList.add('fade');
    setTimeout(function () { paint(i); box.classList.remove('fade'); }, 450);
  }
  function restart() {
    if (timer) clearInterval(timer);
    if (!reduce) timer = setInterval(function () { show((idx + 1) % verses.length); }, 6500);
  }
  paint(0);
  restart();
})();
