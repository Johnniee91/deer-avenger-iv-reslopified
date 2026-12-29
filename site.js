// Put a YouTube video id here to show the trailer section.
const TRAILER_ID = "";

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
if (TRAILER_ID) {
  const section = document.getElementById("trailer");
  section.hidden = false;
  section.querySelector("button").addEventListener("click", (event) => {
    event.currentTarget.replaceWith(el("iframe", {
      src: "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(TRAILER_ID) + "?autoplay=1",
      title: "Trailer", allow: "autoplay; fullscreen; encrypted-media",
    }));
  });
}

// Classic / Remastered slider.
const slider = document.querySelector(".slider");
slider.querySelector("input").addEventListener("input", (e) => slider.style.setProperty("--split", e.target.value + "%"));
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

// Map gallery.
document.querySelector(".maps").append(...MAPS.map((map) => {
  const shot = (i) => `assets/map_${map.id}_${i}.webp`;
  const main = el("img", { src: shot(1), alt: `${map.name}: ${map.place}`, loading: "lazy" });
  const thumbs = [1, 2, 3].map((i) => {
    const b = el("button", { type: "button", ariaLabel: `${map.name} view ${i}` }, el("img", { src: shot(i), alt: "", loading: "lazy" }));
    b.addEventListener("click", () => { main.src = shot(i); press(thumbs, b); });
    return b;
  });
  press(thumbs, thumbs[0]);
  return el("article", { className: "map" }, main, el("h3", { textContent: map.name }), el("p", { textContent: map.place }),
    el("div", { className: "thumbs" }, ...thumbs));
}));

// Gentle parallax in the hero.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const layers = [...document.querySelectorAll("[data-depth]")];
  addEventListener("scroll", () => {
    if (scrollY < innerHeight) layers.forEach((l) => { l.style.transform = `translateY(${scrollY * l.dataset.depth}px)`; });
  }, { passive: true });
}
