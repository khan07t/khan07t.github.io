// Anonymous statistics, sent to GoatCounter. Nothing is saved on or read from the visitor's device.
// Visitors who ask not to be tracked in their browser are not counted.
(() => {
  const { to, host } = document.currentScript.dataset;
  const asksNot = navigator.globalPrivacyControl || navigator.doNotTrack === "1";
  if (location.hostname !== host || asksNot || !navigator.sendBeacon) return;

  const send = (values) => {
    if (navigator.webdriver) values.b = 153; // automated browsers go to the bot list
    navigator.sendBeacon(`${to}?${new URLSearchParams(values)}`);
  };
  const event = (name) => send({ p: name, t: name, e: "true" });

  // The visit: which page, and where it came from. Links can carry a label, like ?ref=linkedin
  const page = { p: location.pathname, t: document.title };
  const label = new URLSearchParams(location.search).get("ref");
  if (/^[\w-]{1,30}$/.test(label || "")) page.q = `ref=${label}`;
  if (document.referrer && new URL(document.referrer).hostname !== host) page.r = document.referrer;
  send(page);

  // Clicks on the links that matter
  const names = [[/_Human\.pdf$/, "CV human"], [/\.pdf$/, "CV AI"], [/^mailto:/, "Email"], [/linkedin\.com/, "LinkedIn"], [/github\.com\/[^/]+\/./, "Project code"], [/github\.com/, "GitHub"]];
  const click = (e) => {
    const link = e.target.closest?.("a[href]");
    const name = link && e.button < 2 && names.find(([test]) => test.test(link.href))?.[1];
    if (name) event(`click: ${name}`);
  };
  addEventListener("click", click);
  addEventListener("auxclick", click);

  // How far people read: a part counts once it has been on screen for a second
  const waiting = new Map();
  const reader = new IntersectionObserver((seen) => seen.forEach(({ target, isIntersecting }) => {
    clearTimeout(waiting.get(target));
    if (isIntersecting) waiting.set(target, setTimeout(() => { reader.unobserve(target); event(`read: ${target.dataset.part}`); }, 1000));
  }), { rootMargin: "-40% 0px -25% 0px" });
  const watch = (part, name) => { part.dataset.part = name; reader.observe(part); };
  document.querySelectorAll('nav a[href^="#"]').forEach((a, i) => {
    const part = document.querySelector(`main > section${a.hash}`);
    if (part) watch(part, `${i + 1} ${a.textContent}`);
  });
  const end = document.querySelector(".story > .links:last-child");
  if (end && location.pathname.startsWith("/projects/")) watch(end, `to the end, ${document.querySelector("h1").textContent}`);
})();
