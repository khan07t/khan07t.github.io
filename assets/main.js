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

const calmly = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (k) => { k = Math.min(1, Math.max(0, k)); return k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; };

// Runs a drawing only while it is on screen. The clock counts seconds and starts again at the end
const run = (box, seconds, draw) => {
  let clock = 0, before, frame;
  const tick = (now) => {
    clock = (clock + Math.min(0.05, (now - (before ?? now)) / 1000)) % seconds;
    before = now;
    draw(clock);
    frame = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([seen]) => {
    cancelAnimationFrame(frame); before = undefined; clock = 0;
    if (seen.isIntersecting) frame = requestAnimationFrame(tick);
  }, { threshold: 0.25 }).observe(box);
};

// Goes through its steps again and again. A click on a step shows that one and waits longer
document.querySelectorAll("[data-play]").forEach((box) => {
  const times = box.dataset.play.split(",").map(Number);
  const buttons = [...box.querySelectorAll(".steps button")];
  let timer;
  const show = (n, wait = times[n]) => {
    clearTimeout(timer);
    box.dataset.step = n;
    buttons.forEach((b, i) => (i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
    if (!calmly) timer = setTimeout(() => show((n + 1) % times.length), wait);
  };
  buttons.forEach((b, i) => b.addEventListener("click", () => show(i, 9000)));
  if (!calmly) new IntersectionObserver(([seen]) => { clearTimeout(timer); if (seen.isIntersecting) show(0); }, { threshold: 0.35 }).observe(box);
});

// The loop: a load goes from stage to stage, once back from Test to Train, then round again
document.querySelectorAll(".loop").forEach((box) => {
  if (calmly) return;
  const texts = box.dataset.says.split("|");
  const title = box.querySelector(".now strong"), line = box.querySelector(".now span");
  const names = ["Collect", "Clean", "Train", "Test", "Deliver"];
  // stage, what it says, what the load looks like when it leaves, takes the way back
  const steps = [[0, texts[0], 0], [1, texts[1], 1], [2, texts[2], 2], [3, texts[3] + " Not yet.", 2, true], [2, "Learn again", 2], [3, texts[3] + " Yes.", 2], [4, texts[4], 0]];
  const STAY = 1.5, GO = 1;
  const views = [...box.querySelectorAll("svg[data-ring]")].map((svg) => ({
    ring: svg.dataset.ring.split(",").map(Number), stops: svg.dataset.stops.split(",").map(Number),
    cargo: svg.querySelector(".cargo"), again: svg.querySelector(".again"),
    parts: [...svg.querySelectorAll(".stop")].sort((a, b) => a.dataset.n - b.dataset.n),
  }));
  let last = -1;
  run(box, steps.length * (STAY + GO), (t) => {
    const n = Math.floor(t / (STAY + GO)), k = ease((t - n * (STAY + GO) - STAY) / GO);
    const [stage, text, look, back] = steps[n];
    views.forEach(({ ring: [cx, cy, rx, ry], stops, cargo, again }) => {
      let x, y;
      if (back) {
        const p = again.getPointAtLength(again.getTotalLength() * k); x = p.x; y = p.y;
      } else {
        const to = stage === 4 ? stops[0] + 360 : stops[stage + 1];
        const a = (stops[stage] + (to - stops[stage]) * k) * Math.PI / 180;
        x = cx + rx * Math.cos(a); y = cy + ry * Math.sin(a);
      }
      cargo.setAttribute("transform", `translate(${x} ${y})`);
    });
    if (n === last) return;
    last = n;
    title.textContent = names[stage]; line.textContent = text;
    box.classList.toggle("back", !!back);
    views.forEach(({ cargo, parts }) => {
      [...cargo.children].forEach((c, i) => c.toggleAttribute("hidden", i !== look));
      parts.forEach((p, i) => p.classList.toggle("on", i === stage));
    });
  });
});

// The bot: the step it is on lights up, the first check goes to a person, the second one passes
document.querySelectorAll(".flow-card").forEach((box) => {
  if (calmly) return;
  const steps = [["doc"], ["bot"], ["gate", "no"], ["human"], ["bot"], ["gate", "yes"], ["bank"]];
  const STAY = 0.7, GO = 0.6;
  const views = [...box.querySelectorAll("[data-flow]")].map((svg) => ({ svg, token: svg.querySelector(".token"), hops: [...svg.querySelectorAll(".hop")] }));
  run(box, steps.length * (STAY + GO) + 0.8, (t) => {
    const n = Math.min(steps.length - 1, Math.floor(t / (STAY + GO))), k = ease((t - n * (STAY + GO) - STAY) / GO);
    views.forEach(({ svg, token, hops }) => {
      const hop = hops[Math.min(n, hops.length - 1)];
      const p = hop.getPointAtLength(hop.getTotalLength() * (n < hops.length ? k : 1));
      token.setAttribute("cx", p.x); token.setAttribute("cy", p.y);
      svg.querySelectorAll("[data-k]").forEach((e) => e.classList.toggle("on", e.dataset.k === steps[n][0]));
      ["yes", "no"].forEach((w) => svg.querySelector("." + w).classList.toggle("on", steps[n][1] === w));
    });
  });
});

// One stage, three acts. They take turns until somebody picks one
document.querySelectorAll("[data-stage]").forEach((stage) => {
  const acts = [...stage.children];
  const buttons = acts.map((a) => a.querySelector("h3 button"));
  const times = [11200, 17500, 9900];
  let current = 0, timer, held = calmly, here = false;
  const show = (n) => {
    clearTimeout(timer);
    current = n;
    acts.forEach((a, i) => { a.classList.toggle("on", i === n); a.style.setProperty("--time", times[i] + "ms"); });
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === n));
    stage.classList.toggle("held", held);
    if (!held && here) timer = setTimeout(() => show((n + 1) % acts.length), times[n]);
  };
  buttons.forEach((b, i) => b.addEventListener("click", () => { held = true; show(i); }));
  stage.classList.add("live");
  show(0);
  new IntersectionObserver(([seen]) => { here = seen.isIntersecting; stage.classList.toggle("here", here); if (!held) show(current); }, { threshold: 0.3 }).observe(stage);
});

// The dashboard: three comments pop up, then the board turns over
document.querySelectorAll("[data-flip]").forEach((board) => {
  const buttons = [...board.querySelectorAll(".tabs button")], panels = [...board.querySelectorAll("[data-panel]")];
  let page = 0, timers = [], here = false;
  const wait = (ms, what) => timers.push(setTimeout(what, ms));
  const comments = (upTo) => panels[page].querySelectorAll("[data-c]").forEach((e) => e.classList.toggle("on", e.dataset.c <= upTo));
  const show = (n) => {
    page = n;
    panels.forEach((p, i) => { p.inert = i !== n; p.classList.toggle("away", i !== n); });
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === n));
    comments(calmly ? 3 : 0);
  };
  const play = () => {
    timers.forEach(clearTimeout); timers = [];
    if (calmly || !here) return;
    [1, 2, 3].forEach((c) => wait(c * 1500 - 500, () => comments(c)));
    wait(10000, () => turn(1 - page));
  };
  const turn = (n) => {
    timers.forEach(clearTimeout); timers = [];
    if (calmly) return show(n);
    const side = n > page ? 1 : -1;
    board.animate([{ transform: "none" }, { transform: `rotateY(${90 * side}deg)` }], { duration: 330, easing: "ease-in", fill: "forwards" }).finished.then((first) => {
      show(n);
      board.animate([{ transform: `rotateY(${-90 * side}deg)` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2, .8, .3, 1.15)" });
      first.cancel(); play();
    });
  };
  buttons.forEach((b, i) => b.addEventListener("click", () => { if (i !== page) turn(i); }));
  board.classList.add("live");
  show(0);
  new IntersectionObserver(([seen]) => { if (seen.isIntersecting === here) return; here = seen.isIntersecting; if (here) comments(0); play(); }, { threshold: 0.45 }).observe(board);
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
