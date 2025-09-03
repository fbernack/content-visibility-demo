const app = document.getElementById("app");
const toggle = document.getElementById("toggle");
const count = document.getElementById("count");

// Initial state from URL param ?cv=true|false
const params = new URLSearchParams(location.search);
const initialCV = /^(1|true|on|yes)$/i.test(params.get("cv") ?? "true");
toggle.checked = initialCV;

// Read initial sections from URL (?sections=number)
const sectionsParam = params.get("sections");
if (sectionsParam && !Number.isNaN(Number(sectionsParam))) {
  const clamped = Math.max(20, Math.min(800, Number(sectionsParam)));
  count.value = clamped;
}

// Prepare dynamic links for preserving sections
const linkOn = document.querySelector('a[href="?cv=true"]');
const linkOff = document.querySelector('a[href="?cv=false"]');
function updateLinks() {
  const n = Math.max(20, Math.min(800, Number(count.value) || 0));
  const base = location.pathname;
  if (linkOn) linkOn.href = `${base}?cv=true&sections=${n}`;
  if (linkOff) linkOff.href = `${base}?cv=false&sections=${n}`;
}

function makeSection(i) {
  const s = document.createElement("section");
  s.className = "section";

  const h = document.createElement("h2");
  h.textContent = `Story #${i + 1}`;

  const p = document.createElement("p");
  p.textContent =
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ".repeat(
      6
    );

  const grid = document.createElement("div");
  grid.className = "grid";
  for (let k = 0; k < 12; k++) {
    const c = document.createElement("div");
    c.className = "card";
    const inner = document.createElement("span");
    inner.className = "noise";
    c.appendChild(inner);
    grid.appendChild(c);
  }

  s.append(h, p, grid);
  return s;
}

function build() {
  document.body.classList.toggle("use-cv", toggle.checked);
  app.innerHTML = "";
  const n = Number(count.value);
  performance.mark("build-start");
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) frag.appendChild(makeSection(i));
  app.appendChild(frag);
  performance.mark("build-end");
  performance.measure("build", "build-start", "build-end");
  const measures = performance.getEntriesByName("build");
  const m = measures[measures.length - 1];
  console.log(
    `Render duration: ${m.duration.toFixed(1)} ms • Sections: ${n} • CV: ${
      toggle.checked ? "on" : "off"
    }`
  );
}

document.getElementById("scrollend").addEventListener("click", () => {
  window.scrollTo({
    top: document.documentElement.scrollHeight,
    behavior: "smooth",
  });
});

document.getElementById("refresh").addEventListener("click", () => {
  location.reload();
});

function setParam(key, val) {
  const url = new URL(location.href);
  url.searchParams.set(key, String(val));
  history.replaceState(null, "", url);
}

toggle.addEventListener("change", () => {
  setParam("cv", toggle.checked ? "true" : "false");
  updateLinks();
  build();
});

count.addEventListener("change", () => {
  const n = Math.max(20, Math.min(800, Number(count.value) || 0));
  count.value = n;
  setParam("sections", n);
  updateLinks();
  build();
});

updateLinks();

build();
