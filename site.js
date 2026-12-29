
const MAPS = [
  { id: "westvirginia", name: "West Virginia", place: "Caribou Creek" },
  { id: "pennsylvania", name: "Pennsylvania", place: "Trailer Park" },
  { id: "wisconsin", name: "Wisconsin", place: "Snow Country" },
  { id: "idaho", name: "Idaho", place: "Pine Forest" },
];

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const press = (group, chosen) => group.forEach((b) => b.setAttribute("aria-pressed", String(b === chosen)));

// Trailer: nothing is requested from YouTube until the button is pressed.
// Classic / Remastered sliders.
const drag = (slider) => slider.querySelector("input").addEventListener("input", (e) => slider.style.setProperty("--split", e.target.value + "%"));
const slider = document.querySelector("#compare .slider");
drag(slider);

// Character before-and-afters. Only Bambo and revealed hunters are published.
const FACES = [["bambo", "Bambo"], ["travis", "Travis"], ["sirWinston", "Sir Winston"], ["elNacho", "El Nacho"]];
document.querySelector(".faces").append(...FACES.map(([id, name]) => {
  const figure = el("figure", { className: "slider portrait" },
    el("img", { className: "after", src: `assets/face_${id}_new.webp`, alt: `${name}, remastered`, loading: "lazy" }),
    el("img", { className: "before", src: `assets/face_${id}_old.webp`, alt: `${name} in 2001`, loading: "lazy" }),
    el("span", { className: "handle", ariaHidden: "true" }),
    el("input", { type: "range", min: 0, max: 100, value: 50, ariaLabel: `Compare ${name}, 2001 and now` }));
  drag(figure);
  return el("div", {}, figure, el("h3", { textContent: name }));
}));

// Guns, then and now.
const GUNS = [["handgun1", "Pistol"], ["handgun2", "Revolver"], ["shotgun2", "Camo shotgun"], ["rifle1", "Bolt-action rifle"], ["autorifle2", "Assault rifle"], ["crossbow", "Crossbow"]];
document.querySelector(".guns").append(...GUNS.map(([id, name]) => el("article", {},
  el("h3", { textContent: name }),
  ...[["old", "2001"], ["new", "Now"]].map(([age, label]) => el("figure", { className: age },
    el("img", { src: `assets/gun_${id}_${age}.webp`, alt: `${name}, ${label}`, loading: "lazy" }),
    el("figcaption", { textContent: label }))))));

document.querySelector(".loading").append(...window.LOADING.map((id) => el("img", { src: `assets/${id}.webp`, alt: "A 3D loading screen scene", loading: "lazy" })));

const tabs = MAPS.map((map) => {
  const tab = el("button", { type: "button", textContent: map.name });
  tab.addEventListener("click", () => {
    slider.querySelector(".before").src = `assets/compare_${map.id}_old.webp`;
    slider.querySelector(".after").src = `assets/compare_${map.id}_new.webp`;
    press(tabs, tab);
  });
  return tab;
});
document.querySelector(".tabs").append(...tabs);
press(tabs, tabs[0]);

// Wanted board. assets/wanted.js only names the hunters already revealed.
document.querySelector(".regions").append(...window.WANTED.map((region) => {
  const open = region.hunters.filter((h) => h.name).length;
  return el("div", { className: "region" },
    el("h3", {}, region.name + " ", el("span", { textContent: `${open}/${region.hunters.length}` })),
    el("div", { className: "hunters" }, ...region.hunters.map((h) => el("div", { className: "hunter" },
      el("img", { src: h.image, alt: h.name || "Unrevealed hunter", loading: "lazy" }),
      el("b", { textContent: h.name || "???" })))));
}));

// Map flyovers. A video loads and plays only while it is on screen.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
  if (isIntersecting) target.play().catch(() => { target.controls = true; });
  else target.pause();
}), { threshold: 0.35 });
document.querySelector(".maps").append(...MAPS.map((map) => {
  const video = el("video", { muted: true, loop: true, playsInline: true, preload: "none",
    poster: `assets/fly_${map.id}.webp`, src: `assets/fly_${map.id}.mp4`,
    ariaLabel: `Camera flight over ${map.place}, ${map.name}` });
  video.muted = true;
  return el("article", { className: "map" }, video, el("h3", { textContent: map.name }), el("p", { textContent: map.place }));
}));

document.querySelectorAll("video").forEach((video) => {
  if (video.dataset.clip) video.src = `assets/clip_${video.dataset.clip}.mp4`;
  video.muted = true;
  if (still) video.controls = true;
  else watcher.observe(video);
});

// Gentle parallax in the hero.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const layers = [...document.querySelectorAll("[data-depth]")];
  addEventListener("scroll", () => {
    if (scrollY < innerHeight) layers.forEach((l) => { l.style.transform = `translateY(${scrollY * l.dataset.depth}px)`; });
  }, { passive: true });
}
