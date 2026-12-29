// Raw alarms, then the cascades, again and again while the picture is in view
document.querySelectorAll("[data-loop]").forEach((panel) => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const labels = panel.querySelectorAll(".say-now span");
  let timer;
  const show = (raw) => {
    panel.classList.toggle("raw", raw);
    labels[0].classList.toggle("on", raw);
    labels[1].classList.toggle("on", !raw);
    timer = setTimeout(() => show(!raw), raw ? 2600 : 5200);
  };
  new IntersectionObserver(([seen]) => {
    clearTimeout(timer);
    if (seen.isIntersecting) show(true);
  }, { threshold: 0.35 }).observe(panel);
});

// Solo / couple / family questions
document.querySelectorAll("[data-tabs]").forEach((box) => {
  const buttons = [...box.querySelectorAll(".tabs button")];
  const panels = [...box.querySelectorAll("[data-panel]")];
  const show = (n) => {
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === n));
    panels.forEach((p, i) => { p.hidden = i !== n; });
  };
  box.querySelector(".tabs").hidden = false;
  panels.forEach((p) => { p.querySelector("b").hidden = true; });
  buttons.forEach((b, i) => b.addEventListener("click", () => show(i)));
  show(0);
});

// Six months of daily orders: a messy line, then the weeks on top of each other, then what they share
document.querySelectorAll(".weeks").forEach((box) => {
  const canvas = box.querySelector("canvas");
  const pen = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seed = 23;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const WEEKS = 26;
  const usual = [0.3, 0.26, 0.34, 0.46, 0.78, 0.48, 0.2];
  const drift = [...Array(WEEKS)].map((_, w) => 0.14 * Math.sin(w / 3.1) + 0.24 * (random() - 0.5));
  const noise = drift.map(() => usual.map(() => (random() + random() - 1) * 0.36));
  const raw = noise.map((week, w) => week.map((n, d) => usual[d] + n + drift[w]));
  const level = noise.map((week, w) => week.map((n, d) => usual[d] + n));
  const mean = usual.map((_, d) => level.reduce((sum, week) => sum + week[d], 0) / WEEKS);

  let W, H;
  const ease = (k) => { k = Math.min(1, Math.max(0, k)); return k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; };
  const mix = (a, b, k) => a + (b - a) * k;
  const dayX = (d) => W * ((d + 0.5) / 7);
  const y = (v) => H - 10 - (v + 0.12) / 1.32 * (H - 20);
  const curve = (points) => {
    pen.beginPath();
    points.forEach(([x, v], i) => {
      if (!i) return pen.moveTo(x, v);
      const [px, pv] = points[i - 1], half = (px + x) / 2;
      pen.bezierCurveTo(half, pv, half, v, x, v);
    });
    pen.stroke();
  };

  // t in seconds. 0 to 2.2 the raw line, to 5 the weeks move, to 6.4 the shared shape, then hold and fade
  const LENGTH = 11;
  const labels = [...box.querySelectorAll(".say-now span")];
  const draw = (t) => {
    pen.clearRect(0, 0, W, H);
    pen.lineCap = pen.lineJoin = "round";
    const back = 1 - ease((t - 10.2) / 0.8);
    const start = ease(t / 0.7);
    const shown = calm ? 1 : back * start;
    const found = ease((t - 5.1) / 1.2);
    const band = found * shown;
    if (band) {
      pen.globalAlpha = band;
      const glow = pen.createLinearGradient(0, 0, 0, H);
      glow.addColorStop(0, "rgb(255 157 115 / .3)"); glow.addColorStop(1, "rgb(255 157 115 / .04)");
      pen.fillStyle = glow;
      pen.fillRect(dayX(4) - W / 14, 0, W / 7, H);
    }
    const all = WEEKS * 7 - 1;
    let last;
    for (let w = 0; w < WEEKS; w++) {
      const k = ease((t - 2.2 - w * 0.055) / 1.3);
      const points = usual.map((_, d) => [mix(12 + (w * 7 + d) / all * (W - 24), dayX(d), k), y(mix(raw[w][d], level[w][d], k))]);
      pen.strokeStyle = "#4C86DB";
      if (last && k < 0.4) {
        pen.globalAlpha = shown * (1 - k / 0.4); pen.lineWidth = 1.5;
        curve([last, points[0]]);
      }
      pen.globalAlpha = shown * mix(mix(1, 0.42, k), 0.2, found); pen.lineWidth = 1.5;
      curve(points);
      last = points[6];
    }
    if (found) {
      pen.save();
      pen.beginPath(); pen.rect(0, 0, dayX(0) - 6 + (dayX(6) - dayX(0) + 12) * found, H); pen.clip();
      pen.globalAlpha = shown; pen.strokeStyle = "#F0743F"; pen.lineWidth = 4.5;
      curve(mean.map((v, d) => [dayX(d), y(v)]));
      pen.restore();
      const dot = ease((t - 5.9) / 0.5);
      pen.globalAlpha = shown; pen.fillStyle = "#fff"; pen.strokeStyle = "#F0743F"; pen.lineWidth = 4;
      if (dot) { pen.beginPath(); pen.arc(dayX(4), y(mean[4]), 8 * dot, 0, 7); pen.fill(); pen.stroke(); }
    }
    pen.globalAlpha = 1;
    const step = t < 2.4 ? 0 : t < 5.2 ? 1 : 2;
    labels.forEach((l, i) => l.classList.toggle("on", i === step && back > 0.5));
    box.classList.toggle("stacked", t > 3.2 && back > 0.5);
    box.classList.toggle("sure", step === 2 && back > 0.5);
  };

  let clock = calm ? 8 : 0, before, frame;
  const size = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * ratio; canvas.height = H * ratio;
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(clock);
  };
  new ResizeObserver(size).observe(canvas);
  if (calm) return;
  const tick = (now) => {
    clock = (clock + Math.min(0.05, (now - (before ?? now)) / 1000)) % LENGTH;
    before = now;
    draw(clock);
    frame = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([seen]) => {
    cancelAnimationFrame(frame); before = undefined;
    if (seen.isIntersecting) frame = requestAnimationFrame(tick);
  }, { threshold: 0.25 }).observe(canvas);
});

// Skills: point at one, or let them pass by on their own
document.querySelectorAll("[data-sky]").forEach((sky) => {
  const groups = [...sky.querySelectorAll(".group")];
  const picker = sky.querySelector(".choose");
  const buttons = [...picker.children];
  let current = -1, timer;
  const show = (n) => {
    if (n === current) return;
    current = n;
    groups.forEach((g, i) => { g.hidden = i !== n; g.classList.toggle("in", i === n); });
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === n));
  };
  const stop = () => { clearInterval(timer); timer = null; };
  buttons.forEach((b, i) => {
    ["click", "focus", "pointerenter"].forEach((type) => b.addEventListener(type, () => { taken = true; stop(); show(i); }));
  });
  let taken = false;
  picker.hidden = false;
  show(0);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  new IntersectionObserver(([seen]) => {
    stop();
    if (seen.isIntersecting && !taken) timer = setInterval(() => show((current + 1) % groups.length), 3200);
  }, { threshold: 0.5 }).observe(sky);
});

// Highlight the section being read in the menu
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
const mark = () => {
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  let current = 0;
  targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
  if (atEnd && scrollY > 0) current = targets.length - 1;
  links.forEach((a, i) => (i === current ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
};
if (links.length) { addEventListener("scroll", mark, { passive: true }); addEventListener("resize", mark); mark(); }

// The skyline layers move at different speeds while scrolling
const hero = document.querySelector(".hero");
if (hero && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const move = () => { if (scrollY < hero.offsetHeight) hero.style.setProperty("--scroll", scrollY); };
  addEventListener("scroll", () => requestAnimationFrame(move), { passive: true });
}

// The title bar shows which part of the section you are looking at
document.querySelectorAll(".chapter ol").forEach((list) => {
  const links = [...list.querySelectorAll("a")];
  const parts = links.map((a) => document.getElementById(a.hash.slice(1)));
  const mark = () => {
    let current = 0;
    parts.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * 0.5) current = i; });
    links.forEach((a, i) => a.classList.toggle("on", i === current));
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
});

// Parts come into view one after the other
const arriving = new IntersectionObserver((seen) => seen.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("seen"); arriving.unobserve(e.target); }
}), { rootMargin: "0px 0px -18% 0px" });
document.querySelectorAll(".reveal").forEach((part) => arriving.observe(part));

// The quick links on phones appear once the buttons at the top are out of sight
const topButtons = document.querySelector(".hero .buttons");
if (topButtons) new IntersectionObserver(([seen]) => document.body.classList.toggle("at-top", seen.isIntersecting)).observe(topButtons);

// At the end of the page the icons leave their corner and land in the contact boxes
const end = document.querySelector("#contact .reach");
if (end) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  new IntersectionObserver(([seen]) => {
    const there = seen.isIntersecting;
    if (there === document.body.classList.contains("at-end")) return;
    const from = [...document.querySelectorAll(".side .follow .icon, .quick .icon")].filter((i) => i.getClientRects().length);
    if (there && !calm) [...end.querySelectorAll(".icon")].forEach((icon, i) => {
      const a = from[i]?.getBoundingClientRect();
      const b = icon.getBoundingClientRect();
      if (!a) return;
      const x = a.left + a.width / 2 - b.left - b.width / 2;
      const y = a.top + a.height / 2 - b.top - b.height / 2;
      icon.animate([{ transform: `translate(${x}px, ${y}px) scale(${a.width / b.width})` }, { transform: "none" }],
        { duration: 750, delay: i * 90, easing: "cubic-bezier(.2, .8, .2, 1)", fill: "backwards" });
    });
    document.body.classList.toggle("at-end", there);
  }, { threshold: 0.6 }).observe(end);
}
