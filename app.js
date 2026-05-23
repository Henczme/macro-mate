const storageKey = "macro-mate-state-v1";
const todayIso = localIsoDate();

const baseFoods = [
  food("鸡胸肉", 165, 31, 0, 3.6, ["鸡胸", "chicken"]),
  food("米饭", 130, 2.7, 28, 0.3, ["白米饭", "rice"]),
  food("鸡蛋", 143, 13, 1.1, 9.5, ["蛋", "egg"]),
  food("牛奶", 60, 3.2, 4.8, 3.3, ["milk"]),
  food("希腊酸奶", 97, 10, 3.6, 5, ["酸奶", "yogurt"]),
  food("燕麦", 389, 16.9, 66, 6.9, ["oats"]),
  food("香蕉", 89, 1.1, 23, 0.3, ["banana"]),
  food("意面", 157, 5.8, 31, 0.9, ["pasta"]),
  food("牛排", 250, 26, 0, 15, ["steak"]),
  food("三文鱼", 208, 20, 0, 13, ["salmon"]),
  food("西兰花", 34, 2.8, 7, 0.4, ["broccoli"]),
  food("橄榄油", 884, 0, 0, 100, ["oil"])
];

const recipes = [
  { name: "鸡胸米饭碗", tags: ["高蛋白", "腿日", "便宜"], kcal: 620, protein: 48, carbs: 78, fat: 10, steps: "鸡胸肉 200g + 米饭 220g + 西兰花。" },
  { name: "酸奶燕麦香蕉", tags: ["早餐", "快速", "高碳水"], kcal: 520, protein: 28, carbs: 76, fat: 12, steps: "希腊酸奶 + 燕麦 + 香蕉。" },
  { name: "牛排土豆盘", tags: ["高蛋白", "增肌"], kcal: 720, protein: 52, carbs: 62, fat: 28, steps: "牛排 200g + 土豆或米饭 + 沙拉。" },
  { name: "三文鱼轻食", tags: ["健康脂肪", "休息日"], kcal: 560, protein: 38, carbs: 32, fat: 28, steps: "三文鱼 + 蔬菜 + 少量主食。" },
  { name: "蛋奶快餐", tags: ["省时", "早餐"], kcal: 430, protein: 30, carbs: 30, fat: 20, steps: "两个鸡蛋 + 牛奶 + 一根香蕉。" }
];

const defaults = {
  settings: {
    goalMode: "maintain",
    bodyWeight: 70,
    targets: { kcal: 2300, protein: 140, carbs: 260, fat: 70 },
    apiEndpoint: ""
  },
  daySettings: {},
  foods: baseFoods,
  meals: []
};

let state = loadState();
let activeDate = todayIso;
let currentView = "dashboard";
let draftItems = [];

const els = {
  viewTitle: q("#viewTitle"),
  activeDate: q("#activeDate"),
  trainingType: q("#trainingType"),
  kcalProgress: q("#kcalProgress"),
  kcalLeft: q("#kcalLeft"),
  proteinProgress: q("#proteinProgress"),
  proteinLeft: q("#proteinLeft"),
  carbsProgress: q("#carbsProgress"),
  carbsLeft: q("#carbsLeft"),
  fatProgress: q("#fatProgress"),
  fatLeft: q("#fatLeft"),
  macroBars: q("#macroBars"),
  mealList: q("#mealList"),
  ideaList: q("#ideaList"),
  refreshIdeas: q("#refreshIdeas"),
  mealForm: q("#mealForm"),
  mealSlot: q("#mealSlot"),
  mealDate: q("#mealDate"),
  foodSelect: q("#foodSelect"),
  grams: q("#grams"),
  servings: q("#servings"),
  manualPreview: q("#manualPreview"),
  smartText: q("#smartText"),
  parseText: q("#parseText"),
  draftList: q("#draftList"),
  photoInput: q("#photoInput"),
  photoPreview: q("#photoPreview"),
  analyzePhoto: q("#analyzePhoto"),
  foodSearch: q("#foodSearch"),
  foodForm: q("#foodForm"),
  foodName: q("#foodName"),
  foodKcal: q("#foodKcal"),
  foodProtein: q("#foodProtein"),
  foodCarbs: q("#foodCarbs"),
  foodFat: q("#foodFat"),
  foodList: q("#foodList"),
  strategyList: q("#strategyList"),
  recipeList: q("#recipeList"),
  goalMode: q("#goalMode"),
  bodyWeight: q("#bodyWeight"),
  targetKcal: q("#targetKcal"),
  targetProtein: q("#targetProtein"),
  targetCarbs: q("#targetCarbs"),
  targetFat: q("#targetFat"),
  saveTargets: q("#saveTargets"),
  autoTargets: q("#autoTargets"),
  apiEndpoint: q("#apiEndpoint"),
  saveApi: q("#saveApi")
};

init();

function init() {
  registerServiceWorker();
  bindMobileInputs();
  els.activeDate.value = activeDate;
  els.mealDate.value = activeDate;
  hydrateSettings();
  fillFoodSelect();
  bindEvents();
  render();
}

function bindEvents() {
  qa(".tab").forEach((button) => on(button, "click", () => switchView(button.dataset.view)));
  qa("[data-jump-log]").forEach((button) => on(button, "click", () => switchView("log")));
  on(els.activeDate, "change", () => {
    activeDate = els.activeDate.value || todayIso;
    els.mealDate.value = activeDate;
    render();
  });
  on(els.trainingType, "change", () => {
    getDaySettings().training = els.trainingType.value;
    saveState();
    render();
  });
  on(els.refreshIdeas, "click", renderIdeas);
  on(els.foodSelect, "change", renderManualPreview);
  on(els.grams, "input", renderManualPreview);
  on(els.servings, "input", renderManualPreview);
  on(els.mealForm, "submit", (event) => {
    event.preventDefault();
    addManualMeal();
  });
  on(els.parseText, "click", parseSmartMeal);
  on(els.photoInput, "change", previewPhoto);
  on(els.analyzePhoto, "click", analyzePhoto);
  on(els.foodSearch, "input", renderFoods);
  on(els.foodForm, "submit", (event) => {
    event.preventDefault();
    addFood();
  });
  on(els.saveTargets, "click", saveTargets);
  on(els.autoTargets, "click", autoTargets);
  on(els.saveApi, "click", () => {
    state.settings.apiEndpoint = els.apiEndpoint.value.trim();
    saveState();
  });
  on(q("#exportJson"), "click", exportJson);
  on(q("#exportCsv"), "click", exportCsv);
  on(q("#importJson"), "change", importJson);
  document.addEventListener("click", handleActionClick);
}

function switchView(view) {
  currentView = view;
  const titles = { dashboard: "总览", log: "记录", foods: "食物库", plan: "推荐", settings: "设置" };
  els.viewTitle.textContent = titles[view];
  qa(".tab").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  qa(".view").forEach((section) => section.classList.remove("active"));
  q(`#${view}View`)?.classList.add("active");
  render();
}

function render() {
  const day = getDaySettings();
  els.trainingType.value = day.training || "rest";
  renderDashboard();
  renderManualPreview();
  renderDrafts();
  renderFoods();
  renderPlan();
}

function renderDashboard() {
  const totals = totalsForDay(activeDate);
  const targets = adjustedTargets();
  renderSummary(totals, targets);
  renderMacroBars(totals, targets);
  renderMeals();
  renderIdeas();
}

function renderSummary(totals, targets) {
  updateProgress(els.kcalProgress, els.kcalLeft, round(totals.kcal), round(targets.kcal), "kcal");
  updateProgress(els.proteinProgress, els.proteinLeft, round(totals.protein), round(targets.protein), "g");
  updateProgress(els.carbsProgress, els.carbsLeft, round(totals.carbs), round(targets.carbs), "g");
  updateProgress(els.fatProgress, els.fatLeft, round(totals.fat), round(targets.fat), "g");
}

function updateProgress(progressEl, leftEl, value, target, unit) {
  progressEl.textContent = `${value} / ${target}${unit === "g" ? "g" : ""}`;
  leftEl.textContent = `剩余 ${Math.max(0, target - value)}${unit}`;
}

function renderMacroBars(totals, targets) {
  const rows = [
    ["热量", totals.kcal, targets.kcal, "kcal", "var(--green)"],
    ["蛋白质", totals.protein, targets.protein, "g", "var(--teal)"],
    ["碳水", totals.carbs, targets.carbs, "g", "var(--gold)"],
    ["脂肪", totals.fat, targets.fat, "g", "var(--red)"]
  ];
  els.macroBars.innerHTML = rows.map(([label, value, target, unit, color]) => {
    const pct = target ? Math.min(120, (value / target) * 100) : 0;
    return `
      <div class="macro-row">
        <div class="macro-top"><span>${label}</span><strong>${round(value)} / ${round(target)}${unit}</strong></div>
        <div class="track"><div class="fill" style="width:${pct}%; background:${color}"></div></div>
      </div>
    `;
  }).join("");
}

function renderMeals() {
  const meals = state.meals.filter((meal) => meal.date === activeDate).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  els.mealList.innerHTML = meals.length ? meals.map(renderMealCard).join("") : empty("今天还没有记录餐食。");
}

function renderMealCard(meal) {
  return `
    <article class="meal-card">
      <div>
        <div class="pill-row">
          <span class="pill">${escapeHtml(meal.slot)}</span>
          <span class="pill">${meal.items.length} 项</span>
        </div>
        <div class="record-title">${escapeHtml(meal.title)}</div>
        <div class="nutrition-line">${macroLine(meal.totals)}</div>
      </div>
      <button class="secondary-button" data-delete-meal="${meal.id}" type="button">删除</button>
    </article>
  `;
}

function renderIdeas() {
  const totals = totalsForDay(activeDate);
  const targets = adjustedTargets();
  const remaining = subtractMacros(targets, totals);
  const chosen = scoreRecipes(remaining).slice(0, 3);
  els.ideaList.innerHTML = chosen.map(renderRecipeCard).join("");
}

function renderRecipeCard(recipe) {
  return `
    <article class="idea-card">
      <div class="pill-row">${recipe.tags.map((tag) => `<span class="pill">${escapeHtml(tag)}</span>`).join("")}</div>
      <div class="record-title">${escapeHtml(recipe.name)}</div>
      <div class="nutrition-line">${macroLine(recipe)}</div>
      <p class="record-meta">${escapeHtml(recipe.steps)}</p>
    </article>
  `;
}

function addManualMeal() {
  const foodItem = state.foods.find((item) => item.id === els.foodSelect.value);
  if (!foodItem) return;
  const grams = normalizeNumber(els.grams.value) || 100;
  const servings = normalizeNumber(els.servings.value) || 1;
  const item = scaleFood(foodItem, grams * servings);
  saveMeal(els.mealSlot.value, els.mealDate.value || activeDate, foodItem.name, [item]);
  els.grams.value = "";
  els.servings.value = "1";
  switchView("dashboard");
}

function parseSmartMeal() {
  const text = els.smartText.value.trim();
  if (!text) return;
  draftItems = parseFoodsFromText(text);
  renderDrafts();
}

function renderDrafts() {
  els.draftList.innerHTML = draftItems.length ? `
    ${draftItems.map((item) => `
      <article class="food-card">
        <div class="record-title">${escapeHtml(item.name)} · ${round(item.grams)}g</div>
        <div class="nutrition-line">${macroLine(item)}</div>
      </article>
    `).join("")}
    <button class="primary-button full-width" data-save-draft type="button">保存草稿餐</button>
  ` : empty("识别结果会出现在这里，确认后再保存。");
}

function parseFoodsFromText(text) {
  const normalized = text.replace(/[，、]/g, ",");
  const parts = normalized.split(/[,;；\n]+/).map((part) => part.trim()).filter(Boolean);
  return parts.map((part) => {
    const foodItem = findFood(part);
    if (!foodItem) return null;
    const grams = inferGrams(part, foodItem.name);
    return scaleFood(foodItem, grams);
  }).filter(Boolean);
}

function inferGrams(text, foodName) {
  const explicit = text.match(/(\d+(?:[.,]\d+)?)\s*g/i);
  if (explicit) return normalizeNumber(explicit[1]);
  if (/两个|2个|two/i.test(text) && /蛋|egg/.test(text)) return 100;
  if (/一个|1个|one/i.test(text) && /蛋|egg/.test(text)) return 50;
  if (/一杯|1杯|cup/i.test(text)) return 250;
  if (/一碗|1碗|bowl/i.test(text)) return foodName.includes("米饭") ? 180 : 250;
  return 100;
}

function findFood(text) {
  const lower = text.toLowerCase();
  return state.foods.find((item) => {
    const names = [item.name, ...(item.aliases || [])].map((name) => String(name).toLowerCase());
    return names.some((name) => lower.includes(name.toLowerCase()));
  });
}

function previewPhoto() {
  const file = els.photoInput.files?.[0];
  if (!file) return;
  els.photoPreview.src = URL.createObjectURL(file);
  els.photoPreview.style.display = "block";
}

async function analyzePhoto() {
  const endpoint = state.settings.apiEndpoint;
  const file = els.photoInput.files?.[0];
  if (!endpoint || !file) {
    alert("请先选择照片，并在设置里填入后端地址。");
    return;
  }
  const base64 = await fileToDataUrl(file);
  const response = await fetch(`${endpoint.replace(/\/$/, "")}/analyze-meal`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image: base64, date: activeDate })
  });
  const data = await response.json();
  draftItems = (data.items || []).map((item) => ({
    name: item.name,
    grams: Number(item.grams || 100),
    kcal: Number(item.kcal || 0),
    protein: Number(item.protein || 0),
    carbs: Number(item.carbs || 0),
    fat: Number(item.fat || 0)
  }));
  renderDrafts();
}

function addFood() {
  const name = els.foodName.value.trim();
  if (!name) return;
  state.foods.push(food(name, normalizeNumber(els.foodKcal.value), normalizeNumber(els.foodProtein.value), normalizeNumber(els.foodCarbs.value), normalizeNumber(els.foodFat.value), []));
  saveState();
  els.foodForm.reset();
  fillFoodSelect();
  renderFoods();
}

function renderFoods() {
  const query = els.foodSearch?.value.trim().toLowerCase() || "";
  const foods = state.foods.filter((item) => !query || item.name.toLowerCase().includes(query));
  els.foodList.innerHTML = foods.map((item) => `
    <article class="food-card">
      <div class="record-title">${escapeHtml(item.name)}</div>
      <div class="nutrition-line">每 100g · ${macroLine(item)}</div>
      <button class="secondary-button" data-delete-food="${item.id}" type="button">删除</button>
    </article>
  `).join("") || empty("没有匹配食物。");
}

function renderPlan() {
  const training = getDaySettings().training || "rest";
  const strategy = {
    rest: ["休息日碳水略低，蛋白保持稳定。", "优先蔬菜、鱼、蛋、酸奶，避免把脂肪吃太高。"],
    legs: ["腿日建议提高碳水，训练前后都可以安排主食。", "蛋白保持足量，晚餐可以用米饭/意面配瘦肉。"],
    push: ["胸肩三头日维持中高碳水。", "训练后补蛋白和适量碳水，帮助恢复。"],
    pull: ["背部训练消耗也高，可以保留足量碳水。", "加入高蛋白主餐，别只喝奶昔。"],
    full: ["全身训练日接近腿日策略。", "热量和碳水都不要压太低。"],
    cardio: ["有氧日看强度，中等强度保持均衡即可。", "若时间长，补一点碳水和电解质。"]
  }[training];
  els.strategyList.innerHTML = strategy.map((text) => `<article class="idea-card">${escapeHtml(text)}</article>`).join("");
  els.recipeList.innerHTML = recipes.map(renderRecipeCard).join("");
}

function fillFoodSelect() {
  els.foodSelect.innerHTML = state.foods.map((item) => `<option value="${item.id}">${escapeHtml(item.name)}</option>`).join("");
  renderManualPreview();
}

function renderManualPreview() {
  const foodItem = state.foods.find((item) => item.id === els.foodSelect.value);
  if (!foodItem) return;
  const grams = normalizeNumber(els.grams.value) || 100;
  const servings = normalizeNumber(els.servings.value) || 1;
  els.manualPreview.textContent = macroLine(scaleFood(foodItem, grams * servings));
}

function handleActionClick(event) {
  const deleteMeal = event.target.closest("[data-delete-meal]");
  const deleteFood = event.target.closest("[data-delete-food]");
  const saveDraft = event.target.closest("[data-save-draft]");
  if (deleteMeal) state.meals = state.meals.filter((meal) => meal.id !== deleteMeal.dataset.deleteMeal);
  if (deleteFood) {
    state.foods = state.foods.filter((item) => item.id !== deleteFood.dataset.deleteFood);
    fillFoodSelect();
  }
  if (saveDraft && draftItems.length) {
    saveMeal(els.mealSlot.value, els.mealDate.value || activeDate, "识别餐食", draftItems);
    draftItems = [];
    els.smartText.value = "";
    switchView("dashboard");
  }
  if (deleteMeal || deleteFood || saveDraft) {
    saveState();
    render();
  }
}

function saveMeal(slot, date, title, items) {
  const totals = items.reduce((sum, item) => addMacros(sum, item), zeroMacros());
  state.meals.push({ id: crypto.randomUUID(), slot, date, title, items, totals, createdAt: new Date().toISOString() });
  saveState();
}

function hydrateSettings() {
  els.goalMode.value = state.settings.goalMode;
  els.bodyWeight.value = state.settings.bodyWeight;
  els.targetKcal.value = state.settings.targets.kcal;
  els.targetProtein.value = state.settings.targets.protein;
  els.targetCarbs.value = state.settings.targets.carbs;
  els.targetFat.value = state.settings.targets.fat;
  els.apiEndpoint.value = state.settings.apiEndpoint || "";
}

function saveTargets() {
  state.settings.goalMode = els.goalMode.value;
  state.settings.bodyWeight = normalizeNumber(els.bodyWeight.value) || state.settings.bodyWeight;
  state.settings.targets = {
    kcal: normalizeNumber(els.targetKcal.value),
    protein: normalizeNumber(els.targetProtein.value),
    carbs: normalizeNumber(els.targetCarbs.value),
    fat: normalizeNumber(els.targetFat.value)
  };
  saveState();
  render();
}

function autoTargets() {
  const weight = normalizeNumber(els.bodyWeight.value) || 70;
  const mode = els.goalMode.value;
  const kcal = mode === "cut" ? weight * 28 : mode === "bulk" ? weight * 38 : weight * 33;
  const protein = weight * (mode === "bulk" ? 2 : 1.8);
  const fat = weight * 0.9;
  const carbs = Math.max(80, (kcal - protein * 4 - fat * 9) / 4);
  els.targetKcal.value = round(kcal);
  els.targetProtein.value = round(protein);
  els.targetCarbs.value = round(carbs);
  els.targetFat.value = round(fat);
  saveTargets();
}

function adjustedTargets() {
  const targets = { ...state.settings.targets };
  const training = getDaySettings().training || "rest";
  if (training === "legs" || training === "full") targets.carbs += 45;
  if (training === "cardio") targets.carbs += 25;
  if (training === "rest") targets.carbs = Math.max(80, targets.carbs - 30);
  return targets;
}

function scoreRecipes(remaining) {
  return [...recipes].sort((a, b) => recipeDistance(a, remaining) - recipeDistance(b, remaining));
}

function recipeDistance(recipe, remaining) {
  return Math.abs(recipe.protein - Math.max(0, remaining.protein)) * 2
    + Math.abs(recipe.carbs - Math.max(0, remaining.carbs))
    + Math.abs(recipe.fat - Math.max(0, remaining.fat))
    + Math.abs(recipe.kcal - Math.max(0, remaining.kcal)) / 20;
}

function totalsForDay(date) {
  return state.meals.filter((meal) => meal.date === date).reduce((sum, meal) => addMacros(sum, meal.totals), zeroMacros());
}

function getDaySettings() {
  state.daySettings[activeDate] ||= { training: "rest" };
  return state.daySettings[activeDate];
}

function scaleFood(item, grams) {
  const factor = grams / 100;
  return {
    name: item.name,
    grams,
    kcal: item.kcal * factor,
    protein: item.protein * factor,
    carbs: item.carbs * factor,
    fat: item.fat * factor
  };
}

function food(name, kcal, protein, carbs, fat, aliases = []) {
  return { id: crypto.randomUUID(), name, kcal: Number(kcal || 0), protein: Number(protein || 0), carbs: Number(carbs || 0), fat: Number(fat || 0), aliases };
}

function macroLine(item) {
  return `${round(item.kcal)} kcal · 蛋白 ${round(item.protein)}g · 碳水 ${round(item.carbs)}g · 脂肪 ${round(item.fat)}g`;
}

function addMacros(a, b) {
  return { kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat };
}

function subtractMacros(a, b) {
  return { kcal: a.kcal - b.kcal, protein: a.protein - b.protein, carbs: a.carbs - b.carbs, fat: a.fat - b.fat };
}

function zeroMacros() {
  return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
}

function bindMobileInputs() {
  qa("[data-numeric]").forEach((input) => {
    on(input, "input", () => {
      input.value = input.value.replace(/[，。]/g, ".").replace(/[^\d.,-]/g, "").replace(/(?!^)-/g, "");
    });
  });
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("service-worker.js").catch(() => {});
}

function exportJson() {
  download("macro-mate-backup.json", JSON.stringify(state, null, 2), "application/json");
}

function exportCsv() {
  const header = ["date", "slot", "title", "kcal", "protein", "carbs", "fat"];
  const rows = state.meals.map((meal) => [meal.date, meal.slot, meal.title, meal.totals.kcal, meal.totals.protein, meal.totals.carbs, meal.totals.fat].map(csvCell).join(","));
  download("macro-mate-meals.csv", [header.join(","), ...rows].join("\n"), "text/csv");
}

function importJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    state = { ...structuredClone(defaults), ...JSON.parse(reader.result) };
    saveState();
    hydrateSettings();
    fillFoodSelect();
    render();
  });
  reader.readAsText(file);
}

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", reject);
    reader.readAsDataURL(file);
  });
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function loadState() {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return structuredClone(defaults);
  try {
    const parsed = JSON.parse(raw);
    return {
      settings: { ...defaults.settings, ...(parsed.settings || {}), targets: { ...defaults.settings.targets, ...(parsed.settings?.targets || {}) } },
      daySettings: parsed.daySettings || {},
      foods: parsed.foods?.length ? parsed.foods : baseFoods,
      meals: parsed.meals || []
    };
  } catch {
    return structuredClone(defaults);
  }
}

function normalizeNumber(value) {
  return Number(String(value || "").replace(",", ".").replace(/[^\d.-]/g, ""));
}

function round(value) {
  return Math.round(Number(value || 0));
}

function localIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function q(selector) {
  return document.querySelector(selector);
}

function qa(selector) {
  return [...document.querySelectorAll(selector)];
}

function on(element, eventName, handler) {
  if (element) element.addEventListener(eventName, handler);
}

function csvCell(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

function empty(text) {
  return `<div class="empty">${escapeHtml(text)}</div>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
