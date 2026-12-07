"use strict";

const cardCount = 184;
const byId = id => document.getElementById(id);
const grid = byId("cards");
const zoom = byId("grid-zoom");
const zoomOut = byId("zoom-out");
const zoomIn = byId("zoom-in");
const viewer = byId("viewer");
const imageArea = byId("image-area");
const fullImage = byId("full-image");
const size = byId("size");
const previous = byId("previous");
const next = byId("next");
let activeCard = 1;

function cardPath(folder, number, extension) {
  return `${folder}/card-${String(number).padStart(3, "0")}.${extension}`;
}

const cards = document.createDocumentFragment();
for (let number = 1; number <= cardCount; number += 1) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "card";
  button.id = `card-${number}`;
  button.setAttribute("aria-haspopup", "dialog");

  const frame = document.createElement("span");
  frame.className = "card-image";
  const thumbnail = document.createElement("img");
  thumbnail.alt = "";
  thumbnail.src = cardPath("thumbnails", number, "webp");
  thumbnail.loading = number <= 12 ? "eager" : "lazy";
  thumbnail.decoding = "async";
  frame.append(thumbnail);

  const label = document.createElement("span");
  label.className = "card-name";
  label.textContent = `Card ${number}`;
  button.append(frame, label);
  button.addEventListener("click", () => openCard(number));
  item.append(button);
  cards.append(item);
}
grid.append(cards);

function updateZoom() {
  const value = zoom.valueAsNumber;
  grid.style.setProperty("--card-width", `${2.2 * value}px`);
  byId("zoom-level").value = `${value}%`;
  zoom.setAttribute("aria-valuetext", `${value} percent`);
  zoomOut.disabled = value <= Number(zoom.min);
  zoomIn.disabled = value >= Number(zoom.max);
}
zoom.addEventListener("input", updateZoom);
zoomOut.addEventListener("click", () => {
  zoom.stepDown();
  updateZoom();
});
zoomIn.addEventListener("click", () => {
  zoom.stepUp();
  updateZoom();
});
updateZoom();

byId("jump-form").addEventListener("submit", event => {
  event.preventDefault();
  const number = byId("card-number").valueAsNumber;
  const card = byId(`card-${number}`);
  card.scrollIntoView({block: "center"});
  card.focus({preventScroll: true});
});

function showCard(number) {
  if (number < 1 || number > cardCount) return;
  activeCard = number;
  const path = cardPath("cards", number, "jpg");
  byId("viewer-title").textContent = `Card ${number}`;
  byId("position").textContent = `${number} of ${cardCount}`;
  fullImage.alt = `Scanned feedback card ${number}`;
  fullImage.src = path;
  const download = byId("download");
  download.href = path;
  download.download = `card ${number}.jpg`;
  previous.disabled = number === 1;
  next.disabled = number === cardCount;
  imageArea.scrollTo(0, 0);
}

function setActualSize(actual) {
  imageArea.classList.toggle("actual-size", actual);
  size.setAttribute("aria-pressed", String(actual));
  size.textContent = actual ? "Fit to window" : "Actual size";
  if (!actual) imageArea.scrollTo(0, 0);
}

function openCard(number) {
  setActualSize(false);
  showCard(number);
  viewer.showModal();
}

size.addEventListener("click", () => {
  setActualSize(!imageArea.classList.contains("actual-size"));
});
byId("close").addEventListener("click", () => viewer.close());
previous.addEventListener("click", () => showCard(activeCard - 1));
next.addEventListener("click", () => showCard(activeCard + 1));

viewer.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (imageArea.classList.contains("actual-size") && event.target === imageArea) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showCard(activeCard + (event.key === "ArrowRight" ? 1 : -1));
  }
});

viewer.addEventListener("close", () => {
  byId(`card-${activeCard}`).focus();
});
