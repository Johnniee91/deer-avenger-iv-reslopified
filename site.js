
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

// The armoury: pick a gun, then watch it, read its parts or compare it with 2001.
const GUNS = [["handgun1", "Beretta"], ["handgun2", ".357 Magnum"], ["handgun3", ".376 Magnum"], ["shotgun1", "Pump shotgun"],
  ["shotgun2", "Camo shotgun"], ["rifle1", "Bolt-action"], ["rifle2", "Sporter rifle"], ["rifle3", "Vintage rifle"],
  ["autorifle1", "MP5"], ["autorifle2", "M-16"], ["autorifle3", "Uzi"], ["crossbow", "Crossbow"]];
const armoury = document.querySelector(".armoury");
const compare = armoury.querySelector(".gun-compare");
const apart = armoury.querySelector(".gun-apart");
const film = armoury.querySelector(".gun-film");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let gun = GUNS[0][0], mode = "film", onScreen = false;
drag(compare);

// Move a label down while it covers an earlier one.
function spread() {
  const placed = [];
  for (const item of apart.querySelectorAll("li")) {
    item.style.marginTop = "0px";
    let box = item.getBoundingClientRect(), down = 0;
    const hits = () => placed.some((p) => box.left < p.right && box.right > p.left && box.top < p.bottom && box.bottom > p.top);
    while (hits() && down < 80) {
      item.style.marginTop = (down += 4) + "px";
      box = item.getBoundingClientRect();
    }
    placed.push(box);
  }
}
addEventListener("resize", spread);
const run = () => {
  if (mode === "film" && onScreen && !calm) film.play().catch(() => {});
  else film.pause();
};
function showGun() {
  const name = GUNS.find((g) => g[0] === gun)[1];
  film.hidden = mode !== "film";
  apart.hidden = mode !== "apart";
  compare.hidden = mode !== "compare";
  if (mode === "film" && film.dataset.gun !== gun) {
    film.dataset.gun = gun;
    film.muted = true;
    film.poster = `assets/gun_${gun}_still.webp`;
    film.src = `assets/gun_${gun}.mp4`;
    film.controls = calm;
    film.setAttribute("aria-label", `${name} firing, reloading and coming apart`);
  }
  if (mode === "apart") {
    const image = apart.querySelector("img");
    image.src = `assets/gun_${gun}_apart.webp`;
    image.alt = `${name}, exploded view`;
    apart.querySelector(".callouts").replaceChildren(...window.GUN_PARTS[gun].map((part) => {
      const item = el("li", { textContent: part.name });
      item.style.left = part.x * 100 + "%";
      item.style.top = part.y * 100 + "%";
      return item;
    }));
    spread();
  }
  if (mode === "compare") {
    for (const [age, side] of [["old", "before"], ["new", "after"]]) {
      const image = compare.querySelector("." + side);
      image.src = `assets/gun_${gun}_${age}.webp`;
      image.alt = age === "old" ? `${name} in 2001` : `${name}, rebuilt`;
    }
  }
  run();
}
new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; run(); }).observe(armoury);

const choose = (buttons, chosen) => buttons.forEach((b) => b.setAttribute("aria-pressed", b === chosen));
const gunTabs = GUNS.map(([id, name]) => {
  const button = el("button", { type: "button", textContent: name });
  button.setAttribute("aria-pressed", id === gun);
  button.addEventListener("click", () => { gun = id; choose(gunTabs, button); showGun(); });
  return button;
});
armoury.querySelector(".gun-tabs").append(...gunTabs);
const modes = [...armoury.querySelectorAll(".modes button")];
modes.forEach((button) => button.addEventListener("click", () => { mode = button.dataset.mode; choose(modes, button); showGun(); }));
showGun();

document.querySelector(".loading").append(...window.LOADING.map((id) => el("video", {
  src: `assets/${id}.mp4`, poster: `assets/${id}.webp`, muted: true, loop: true, playsInline: true, preload: "none",
  ariaLabel: "An animated 3D loading screen" })));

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

document.querySelectorAll(".maps video, video[data-clip], .loading video").forEach((video) => {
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
