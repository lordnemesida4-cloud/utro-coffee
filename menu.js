"use strict";

const menuItems = [...document.querySelectorAll(".menu-item")];
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const captions = {
  coffee: "Кофе · от эспрессо до рафа",
  breakfast: "Завтраки · весь день",
  pastry: "Выпечка · к вашей чашке",
  other: "Не кофе · тоже с характером",
  all: "Всё меню · выбирайте не спеша",
};

function filterMenu(category) {
  if (!Object.hasOwn(captions, category)) return;
  let count = 0;
  for (const item of menuItems) {
    item.hidden = category !== "all" && item.dataset.category !== category;
    if (!item.hidden) count++;
  }
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === category));
  }
  document.querySelector("#category-caption").textContent = captions[category];
  document.querySelector("#menu-status").textContent =
    `Показано позиций: ${count}. ${captions[category]}.`;
}

filterButtons.forEach((button) => {
  const count = button.querySelector("span");
  if (count) {
    count.textContent = String(
      menuItems.filter((item) => item.dataset.category === button.dataset.filter).length,
    ).padStart(2, "0");
  }
  button.addEventListener("click", () => filterMenu(button.dataset.filter));
});
filterMenu("coffee");
document.querySelector(".menu-toolbar").hidden = false;

const form = document.querySelector("#coffee-form");
const recommendationLink = document.querySelector("#recommendation-link");
const recommendations = {
  "milk-soft": ["cappuccino", "Мягкий кофе с молочной пеной. Хороший повод сделать паузу."],
  "milk-strong": ["flatwhite", "Больше вкуса кофе, меньше молока. Для тех, кто любит поярче."],
  "milk-sweet": ["raf", "Сливочный, с ванилью и кардамоном. Маленький десерт в чашке."],
  "black-soft": ["filter", "Лёгкий фильтр без молока. Можно пить медленно и замечать оттенки."],
  "black-strong": ["espresso", "Насыщенный и короткий. Весь характер зерна в маленькой чашке."],
  "black-sweet": [
    "filter",
    "Попробуйте фильтр на новом зерне: спросите бариста о фруктовых нотах дня.",
  ],
};

function updateRecommendation() {
  const selection = new FormData(form);
  const result = recommendations[`${selection.get("milk")}-${selection.get("mood")}`];
  if (!result) return;
  const [id, description] = result;
  const item = document.getElementById(`dish-${id}`);
  document.querySelector("#recommendation-name").textContent =
    item.querySelector(".dish-name").textContent;
  document.querySelector("#recommendation-text").textContent = description;
  const price = document.querySelector("#recommendation-price");
  price.textContent = item.querySelector(".dish-price").textContent + " ";
  const size = document.createElement("small");
  size.textContent = "/ " + item.querySelector(".dish-bottom>span").textContent;
  price.append(size);
  recommendationLink.href = `#dish-${id}`;
}

form.hidden = false;
form.addEventListener("change", updateRecommendation);
form.addEventListener("submit", (event) => event.preventDefault());
updateRecommendation();

function revealDish(hash, moveFocus = false) {
  const item = menuItems.find((item) => `#${item.id}` === hash);
  if (!item) return;
  filterMenu(item.dataset.category);
  item.open = true;
  item.classList.remove("selected");
  requestAnimationFrame(() => {
    item.classList.add("selected");
    if (moveFocus) item.querySelector("summary").focus({ preventScroll: true });
    item.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  });
}

recommendationLink.addEventListener("click", (event) => {
  event.preventDefault();
  const hash = recommendationLink.hash;
  if (location.hash !== hash) history.pushState(null, "", hash);
  revealDish(hash, true);
});
window.addEventListener("hashchange", () => revealDish(location.hash));
if (location.hash.startsWith("#dish-")) revealDish(location.hash);
