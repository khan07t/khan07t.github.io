// Raw alarms / cascades button
document.querySelectorAll("[data-toggle]").forEach((panel) => {
  const button = panel.querySelector("button");
  button.hidden = false;
  button.addEventListener("click", () => {
    const raw = panel.classList.toggle("raw");
    button.textContent = raw ? button.dataset.off : button.dataset.on;
  });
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
