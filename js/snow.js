(function () {
  "use strict";

  function initChristmasSnow() {
    if (document.getElementById("christmas-snow-canvas")) return;
    if (!document.body) return;

    // 3D perspective snow ported from SnowKenBurns — stays active even with prefers-reduced-motion
    var reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var isMobile = window.innerWidth < 768;
    var count = isMobile ? 180 : 340;
    var speed = reducedMotion ? 0.35 : 0.6;
    var wind = 0.25;
    var parallax = true;

    var canvas = document.createElement("canvas");
    canvas.id = "christmas-snow-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Pre-render one soft radial snowflake sprite (64x64) for crisp, fast stamping
    var sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    var sctx = sprite.getContext("2d");
    var gradient = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.4, "rgba(240,248,255,0.85)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    sctx.fillStyle = gradient;
    sctx.fillRect(0, 0, 64, 64);

    function rand(min, max) {
      return Math.random() * (max - min) + min;
    }

    function wrap(v) {
      return ((((v + 1000) % 2000) + 2000) % 2000) - 1000;
    }

    var flakes = [];
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: rand(-1000, 1000),
        y: rand(-1000, 1000),
        z: rand(-1000, 1000),
        vx: rand(-1.5, 1.5),
        vy: rand(3, 7),
        vz: rand(-1.5, 1.5),
        size: rand(6, 14),
      });
    }

    var width = 0;
    var height = 0;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });

    var pointer = { x: 0, y: 0 };
    var camera = { x: 0, y: 0 };

    if (parallax) {
      window.addEventListener(
        "pointermove",
        function (e) {
          pointer.x = e.clientX - width / 2;
          pointer.y = e.clientY - height / 2;
        },
        { passive: true }
      );
    }

    var frame = 0;
    var last = performance.now();

    function draw(now) {
      var dt = Math.min((now - last) / (1000 / 60), 3);
      last = now;

      var ease = 1 - Math.pow(0.95, dt);
      camera.x += (pointer.x - camera.x) * ease;
      camera.y += (pointer.y - camera.y) * ease;

      ctx.clearRect(0, 0, width, height);
      var focal = height * 0.65;

      for (var j = 0; j < flakes.length; j++) {
        var f = flakes[j];
        f.x = wrap(f.x + (f.vx + wind) * speed * dt);
        f.y = wrap(f.y + f.vy * speed * dt);
        f.z = wrap(f.z + f.vz * speed * dt);

        var depth = 1000 - f.z;
        if (depth < 50) continue;

        var scale = focal / depth;
        var shift = 1 - depth / 1000;
        var px = width / 2 + f.x * scale + camera.x * shift * 0.25;
        var py = height / 2 + f.y * scale + camera.y * shift * 0.25;
        var size = Math.min(f.size * scale, 22);

        if (px < -size || px > width + size || py < -size || py > height + size) {
          continue;
        }

        ctx.globalAlpha = Math.min(0.9, Math.max(0.18, scale * 1.1));
        ctx.drawImage(sprite, px - size / 2, py - size / 2, size, size);
      }

      frame = requestAnimationFrame(draw);
    }

    document.addEventListener("visibilitychange", function () {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });

    frame = requestAnimationFrame(draw);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChristmasSnow);
  } else {
    initChristmasSnow();
  }
})();
