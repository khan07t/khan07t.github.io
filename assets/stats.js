// The private statistics page. It reads the numbers from GoatCounter with a key that stays in this browser
{
const API = document.currentScript.dataset.api;
const $ = (id) => document.getElementById(id);
// Everything that comes from outside goes in as text, never as markup
const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k.startsWith("--") ? e.style.setProperty(k, v) : k in e && k !== "role" ? (e[k] = v) : e.setAttribute(k, v);
  e.append(...kids);
  return e;
};
const memory = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private window */ } },
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const many = (n, one, more = one + "s") => `${n.toLocaleString("en")} ${n === 1 ? one : more}`;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const most = (a, b) => b.count - a.count;
const share = (n, of) => (of ? Math.round((n / of) * 100) : 0);
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const back = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
const nice = (d, o = { weekday: "short", day: "numeric", month: "short" }) => d.toLocaleDateString("en-GB", o);

const PARTS = ["1 About me", "2 What I do", "3 Projects", "4 Experience", "5 How I work", "6 Skills", "7 Contact"];
const SOURCES = [
  [/^linkedin$|linkedin\.com|^com\.linkedin/i, "LinkedIn", "--blue"], [/^cv-human$/, "Human CV", "--orange"], [/^cv-ai$/, "AI CV", "--mint"],
  [/^application$/, "Application", "--rose"], [/^$|^\(unknown\)$/, "Direct or unknown", "--yellow"],
];
const state = { days: 30, pick: "visits", source: null, example: false, model: null };

/* ---------- Getting the numbers ---------- */
const ask = async (path, query) => {
  let answer;
  for (let tries = 0; tries < 3; tries++) {
    try {
      answer = await fetch(`${API}/api/v0/stats/${path}?${new URLSearchParams(query)}`, { headers: { Authorization: `Bearer ${memory.get("goat-key")}`, "Content-Type": "application/json" } });
    } catch { throw new Error(`I can't reach GoatCounter. An ad blocker may be stopping this page. Allow ${API.slice(8)} and try again.`); }
    if (answer.status !== 429) break;
    await wait(1200);
  }
  if (answer.status === 401) throw Object.assign(new Error("GoatCounter doesn't know this key. Copy it again and paste the whole key."), { key: true });
  if (answer.status === 403) throw Object.assign(new Error("This key isn't allowed to read statistics. Create one with \u201cRead statistics\u201d ticked."), { key: true });
  if (!answer.ok) throw new Error(`GoatCounter answered with an error (${answer.status}). Try again in a minute.`);
  await wait(270); // at most 4 questions a second
  return answer.json();
};
const load = async (days) => {
  const soon = new Date(); soon.setMinutes(60, 0, 0);
  const now = { start: back(days - 1).toISOString(), end: soon.toISOString(), limit: 100 };
  const hits = (await ask("hits", { ...now, group: "day" })).hits || [];
  const home = hits.find((h) => h.path === "/" && !h.event);
  const only = home && { ...now, include_paths: home.path_id };
  const list = async (page) => (only ? (await ask(page, only)).stats || [] : []);
  const refs = await list("toprefs"), places = await list("locations"), systems = await list("systems");
  const before = home ? (await ask("hits", { start: back(days * 2 - 1).toISOString(), end: back(days - 1).toISOString(), include_paths: home.path_id, limit: 1 })).hits?.[0]?.count || 0 : 0;
  return { hits, refs, places, systems, before };
};
// Example numbers in the same shape as GoatCounter's answer
const example = (days) => {
  let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hours = [0, 0, 0, 0, 0, 0, .2, .6, 1.4, 2.2, 2.6, 2.1, 1.3, 1.7, 2.2, 1.9, 1.5, 1, .8, .9, 1, .7, .3, .1];
  const stats = Array.from({ length: days }, (_, i) => {
    const d = back(days - 1 - i), busy = [.35, 1, 1.5, 1.2, 1.1, .8, .3][d.getDay()] * (i % 11 === 6 ? 2.3 : 1);
    const hourly = hours.map((h) => (r() < h * busy * .085 ? 1 + (r() < .2) : 0));
    return { day: key(d), hourly, daily: sum(hourly) };
  });
  const total = sum(stats.map((s) => s.daily));
  const page = (path, title, part, event = true) => {
    const s = stats.map((x) => { const hourly = x.hourly.map((n) => sum(Array.from({ length: n }, () => +(r() < part)))); return { day: x.day, hourly, daily: sum(hourly) }; });
    return { path, title, event, count: sum(s.map((x) => x.daily)), stats: s };
  };
  const split = (names) => { let left = total; return names.map(([name, part], i) => { const count = i === names.length - 1 ? left : Math.min(left, Math.round(total * part)); left -= count; return { name, count }; }); };
  const vw = "Finding the alarms that belong together", th = "Turning hotel photos into traveller questions";
  return {
    hits: [{ path: "/", event: false, count: total, stats, title: "Home" }, ...PARTS.map((p, i) => page(`read: ${p}`, "", [.93, .84, .71, .58, .47, .41, .33][i])),
      page("click: CV human", "", .3), page("click: CV AI", "", .13), page("click: LinkedIn", "", .12), page("click: Email", "", .05), page("click: GitHub", "", .08),
      page("/projects/volkswagen/", `${vw} | Adnan Khan`, .24, false), page("/projects/trivago-thesis/", `${th} | Adnan Khan`, .17, false), page(`read: to the end, ${vw}`, "", .12), page(`read: to the end, ${th}`, "", .07)],
    refs: split([["linkedin", .36], ["cv-human", .22], ["application", .14], ["cv-ai", .07], ["github.com", .05], ["", 0]]),
    places: split([["Germany", .72], ["India", .1], ["Netherlands", .07], ["United Kingdom", .05], ["Spain", 0]]),
    systems: split([["Windows", .44], ["iOS", .22], ["macOS", .18], ["Android", 0]]), before: Math.round(total * .78),
  };
};

/* ---------- From answers to a model ---------- */
const build = (raw, days) => {
  const dates = Array.from({ length: days }, (_, i) => back(days - 1 - i));
  const find = (path, event) => raw.hits.filter((h) => h.path === path && !!h.event === event);
  const series = (...pages) => {
    const by = new Map();
    pages.flat().forEach((p) => (p.stats || []).forEach((s) => by.set(s.day, (by.get(s.day) || 0) + s.daily)));
    return { count: sum(pages.flat().map((p) => p.count)), values: dates.map((d) => by.get(key(d)) || 0) };
  };
  const event = (name) => series(find(name, true));
  const home = find("/", false);
  const heat = Array.from({ length: 7 }, () => Array(24).fill(0));
  home.flatMap((h) => h.stats || []).forEach((s) => { const d = (new Date(`${s.day}T12:00`).getDay() + 6) % 7; (s.hourly || []).forEach((n, h) => { heat[d][h] += n; }); });
  const merged = new Map();
  raw.refs.forEach(({ name, count }) => {
    const known = SOURCES.find(([test]) => test.test(name || ""));
    const label = known ? known[1] : name;
    merged.set(label, { label, colour: `var(${known ? known[2] : "--grey"})`, count: (merged.get(label)?.count || 0) + count });
  });
  return {
    days, dates, heat, before: raw.before, places: [...raw.places].sort(most), systems: [...raw.systems].sort(most),
    sources: [...merged.values()].filter((s) => s.count).sort(most),
    visits: series(home), human: event("click: CV human"), robot: event("click: CV AI"),
    contact: series(find("click: Email", true), find("click: LinkedIn", true)),
    stories: series(raw.hits.filter((h) => !h.event && h.path.startsWith("/projects/"))),
    read: PARTS.map((p) => ({ name: p.slice(2), count: event(`read: ${p}`).count })),
    projects: raw.hits.filter((h) => !h.event && h.path.startsWith("/projects/")).map((h) => {
      const title = (h.title || h.path).split(" | ")[0];
      return { title, count: h.count, end: event(`read: to the end, ${title}`).count };
    }).sort(most),
  };
};

/* ---------- Drawing ---------- */
const PICKS = [["visits", "Visits"], ["human", "Human CV opened"], ["robot", "AI CV opened"], ["contact", "Email or LinkedIn clicked"], ["stories", "Project stories opened"]];
const period = (days) => (days === 365 ? "year" : `${days} days`);
const fill = (id, ...kids) => $(id).replaceChildren(...kids);
const none = (text) => el("p", { className: "none" }, text);

const city = (m) => {
  const windows = [...$("windows").children], water = [...$("water").children], total = sum(m.sources.map((s) => s.count));
  const each = Math.max(1, Math.ceil(total / windows.length));
  const lit = m.sources.flatMap((s) => Array(Math.max(1, Math.round(s.count / each))).fill(s)).slice(0, windows.length);
  // A fixed jump spreads the sources over the whole city
  windows.forEach((w, i) => {
    const n = (i * 37) % windows.length, s = lit[n], hide = state.source && s?.label !== state.source;
    [w, water[i]].forEach((e) => { e.style.fill = s ? s.colour : ""; e.style.transitionDelay = state.source ? "0s" : `${n * 9}ms`; e.classList.toggle("dim", !!(s && hide)); });
  });
  $("windowkey").textContent = total ? `Each lit window is ${each === 1 ? "one visit" : `about ${each} visits`}. Pick a source to see its windows.` : "No window is lit yet. The first visit lights one.";
  fill("sourcelist", ...m.sources.map((s) => el("button", {
    type: "button", className: "source", "--c": s.colour, "aria-pressed": state.source === s.label,
    onclick: () => { state.source = state.source === s.label ? null : s.label; city(m); [...$("sourcelist").children].find((b) => b.textContent.startsWith(s.label))?.focus(); },
  }, el("i"), `${s.label} `, el("strong", {}, String(s.count)))));
};

const chart = (m) => {
  const [, name] = PICKS.find(([id]) => id === state.pick), values = m[state.pick].values, size = m.days > 31 ? 7 : 1, bars = [];
  // Long periods go by week, counted back from today
  for (let end = values.length; end > 0; end -= size) { const from = Math.max(0, end - size); bars.unshift({ from: m.dates[from], to: m.dates[end - 1], n: sum(values.slice(from, end)) }); }
  const top = Math.max(1, ...bars.map((b) => b.n)), box = $("chart");
  const rest = m[state.pick].count ? `${name}, per ${size === 1 ? "day" : "week"}. The highest bar is ${top}. Point at a bar to read it.` : `${name}: nothing in this period yet.`;
  const say = (i) => {
    [...box.children].forEach((c, n) => c.classList.toggle("on", n === i));
    const b = bars[i];
    $("readout").textContent = b ? `${size === 1 ? nice(b.from) : `${nice(b.from, { day: "numeric", month: "short" })} to ${nice(b.to, { day: "numeric", month: "short" })}`}: ${b.n}` : rest;
  };
  let at = -1;
  fill("chart", ...bars.map((b) => el("div", { "--h": `${(b.n / top) * 100}%` }, el("i"))));
  box.setAttribute("aria-label", `${name}: ${m[state.pick].count} in ${m.days} days, at most ${top} in one ${size === 1 ? "day" : "week"}. Use the arrow keys to read each one.`);
  box.onpointermove = box.onpointerdown = (e) => { const r = box.getBoundingClientRect(); say(at = Math.min(bars.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * bars.length)))); };
  box.onpointerleave = (e) => { if (e.pointerType === "mouse") say(at = -1); };
  box.onkeydown = (e) => { const go = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (go) { e.preventDefault(); say(at = Math.min(bars.length - 1, Math.max(0, at < 0 ? bars.length - 1 : at + go))); } };
  say(-1);
  fill("axis", el("span", {}, nice(bars[0].from, { day: "numeric", month: "short" })), el("span", {}, "Today"));
  fill("picks", ...PICKS.map(([id, label]) => el("button", { type: "button", "aria-pressed": id === state.pick, onclick: () => { state.pick = id; chart(m); $("picks").querySelector("[aria-pressed=true]").focus(); } },
    el("b", {}, m[id].count.toLocaleString("en")), label, el("small", {}, id === "visits" || !m.visits.count || id === "stories" ? "\u00a0" : `${share(m[id].count, m.visits.count)} per 100 visits`))));
};

const rows = (id, list, empty) => {
  const top = Math.max(1, ...list.map((l) => l.count));
  fill(id, ...(list.length ? list.map((l) => el("div", { className: "row" }, el("p", {}, el("span", {}, l.name || "Unknown"), el("b", {}, String(l.count))), el("i", { "--w": `${(l.count / top) * 100}%` }), l.note ? el("small", {}, l.note) : "")) : [none(empty)]));
};

const leave = (m) => { // the part where most people stop
  const drops = m.read.slice(1).map((p, i) => ({ after: m.read[i].name, n: m.read[i].count - p.count })).sort((a, b) => b.n - a.n);
  return m.visits.count >= 10 && drops[0]?.n > 1 ? drops[0] : null;
};
const busiest = (m) => {
  let best = { n: 0 };
  m.heat.forEach((day, d) => { const n = sum(day); if (n > best.n) best = { n, d }; });
  return best.n >= 5 ? ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][best.d] : null;
};
const winner = (m) => { const h = m.human.count, r = m.robot.count; return !h && !r ? "Nobody has opened a CV yet" : h === r ? `Humans and AI are level, ${h} each` : h > r ? `Humans are ahead, ${h} to ${r}` : `AI is ahead, ${r} to ${h}`; };
const headline = (m) => `${many(m.visits.count, "visit")} in ${m.days === 365 ? "a year" : `${m.days} days`}`;
const change = (m) => { const d = m.visits.count - m.before; return !m.before ? "" : d ? `${Math.abs(d)} ${d > 0 ? "more" : "fewer"} than the ${period(m.days)} before. ` : `The same as the ${period(m.days)} before. `; };
const origin = (m) => { const s = m.sources.find((x) => !x.label.startsWith("Direct")); return s ? `${s.label} brought the most people you can trace, with ${many(s.count, "visit")}.` : ""; };

const draw = () => {
  const m = state.model, all = m.visits.count;
  $("headline").textContent = headline(m);
  $("subline").textContent = (state.example ? "Example numbers. " : "") + (all ? change(m) + origin(m) : "Nothing counted yet. Open your site once and come back in a minute.");
  document.querySelectorAll(".ranges button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.days === m.days));
  city(m); chart(m);

  const stop = leave(m), base = Math.max(all, ...m.read.map((p) => p.count), 1);
  $("readtitle").textContent = stop ? `The biggest drop comes after ${stop.after}` : "How far people read";
  fill("read", ...m.read.map((p, i) => el("div", { className: "step", "--w": `${(p.count / base) * 100}%`, "--o": 1 - i * .07 }, el("span", {}, p.name), el("div", {}, el("i")), el("span", {}, el("b", {}, String(p.count)), el("small", {}, ` ${share(p.count, base)}%`)))));

  $("dueltitle").textContent = winner(m);
  const side = (name, n, line) => el("div", { className: `side ${name}`, "--share": Math.max(n, .01) }, el("b", {}, String(n)), el("span", {}, line));
  fill("duel", side("human", m.human.count, "opened the CV as a human"), side("robot", m.robot.count, "opened it as an AI"));

  const day = busiest(m), top = Math.max(1, ...m.heat.flat()), names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  $("whentitle").textContent = day ? `${day} is the busiest day` : "When they visit";
  const cell = (n, d, h) => el("i", { ...(n ? { "data-n": n } : {}), onpointerenter: () => { $("heatout").textContent = `${names[d]}, ${h}:00 to ${h + 1}:00: ${many(n, "visit")}`; }, style: n ? `background: color-mix(in oklab, #24507F, #B4D6FF ${Math.round((n / top) * 100)}%)` : "" });
  fill("heat", ...m.heat.flatMap((line, d) => [el("span", {}, names[d]), ...line.map((n, h) => cell(n, d, h))]), el("span"), ...[0, 6, 12, 18].map((h) => el("span", { className: "hour" }, `${h}:00`)));
  $("heatout").textContent = "The brighter the square, the more visits in that hour.";

  rows("stories", m.projects.map((p) => ({ name: p.title, count: p.count, note: `${p.end} read to the end` })), "Nobody has opened a story yet.");
  rows("countries", m.places.slice(0, 6), "No countries yet.");
  rows("devices", m.systems.slice(0, 6), "No devices yet.");
  $("updated").textContent = state.example ? "Example numbers, not your real visits." : `Updated at ${new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
  $("forget").textContent = state.example ? "Connect my numbers" : "Disconnect";
  $("forget").hidden = document.documentElement.dataset.example === "on";
};

const summary = (m) => [
  `${state.example ? "EXAMPLE NUMBERS\n" : ""}khan07t.github.io, last ${period(m.days)}`, `Visits: ${m.visits.count} (${period(m.days)} before: ${m.before})`,
  `Sources: ${m.sources.map((s) => `${s.label} ${s.count}`).join(", ") || "none"}`, `Read: ${m.read.map((p) => `${p.name} ${p.count}`).join(", ")}`,
  `CV opened: human ${m.human.count}, AI ${m.robot.count}`, `Email or LinkedIn clicked: ${m.contact.count}`,
  `Stories: ${m.projects.map((p) => `${p.title} ${p.count}, to the end ${p.end}`).join("; ") || "none"}`,
  `Countries: ${m.places.map((p) => `${p.name || "Unknown"} ${p.count}`).join(", ") || "none"}`, `Devices: ${m.systems.map((p) => `${p.name || "Unknown"} ${p.count}`).join(", ") || "none"}`, `Busiest day: ${busiest(m) || "too early to say"}`,
].join("\n");

/* ---------- Running it ---------- */
const connect = (problem = "") => {
  $("board").hidden = true; $("connect").hidden = false; document.querySelector(".ranges").hidden = true;
  $("headline").textContent = "Your visitors"; $("subline").textContent = "See where they come from and what they read.";
  [...$("windows").children, ...$("water").children].forEach((w) => { w.style.fill = ""; w.classList.remove("dim"); });
  $("problem").textContent = problem;
};
let turn = 0;
const show = async () => {
  const mine = ++turn, days = state.days;
  document.body.classList.add("loading");
  if (!state.example) $("updated").textContent = "Getting the numbers";
  try {
    const raw = state.example ? example(days) : await load(days);
    if (mine !== turn) return;
    state.model = build(raw, days); state.source = null;
    $("connect").hidden = true; $("board").hidden = false; document.querySelector(".ranges").hidden = false;
    draw();
  } catch (e) {
    if (mine !== turn) return;
    if (e.key) memory.set("goat-key", null);
    if (e.key || !state.model) connect(e.message); else $("updated").textContent = e.message;
  } finally { if (mine === turn) document.body.classList.remove("loading"); }
};
$("form").onsubmit = (e) => { e.preventDefault(); const k = $("key").value.trim(); if (!k) return; memory.set("goat-key", k); $("key").value = ""; $("problem").textContent = "Connecting"; state.example = false; state.model = null; show(); };
$("example").onclick = () => { state.example = true; show(); scrollTo(0, 0); };
$("refresh").onclick = show;
$("forget").onclick = () => { turn++; memory.set("goat-key", null); state.example = false; state.model = null; connect(); scrollTo(0, 0); };
$("copy").onclick = async () => { try { await navigator.clipboard.writeText(summary(state.model)); $("copy").textContent = "Copied"; } catch { $("copy").textContent = "Couldn't copy"; } setTimeout(() => { $("copy").textContent = "Copy a summary"; }, 2000); };
document.querySelectorAll(".ranges button").forEach((b) => { b.onclick = () => { state.days = +b.dataset.days; show(); }; });
state.example = document.documentElement.dataset.example === "on";
if (state.example || memory.get("goat-key")) show(); else connect();
setInterval(() => { if (!document.hidden && !state.example && memory.get("goat-key") && !state.source) show(); }, 600000);
}
