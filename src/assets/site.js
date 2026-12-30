const theme = document.querySelector("#theme");
const root = document.documentElement;
function syncTheme() {
  theme.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
}
syncTheme();
theme.hidden = false;
theme.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  syncTheme();
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
});

const filters = document.querySelector("#filters");
if (filters) {
  const buttons = filters.querySelectorAll("[data-filter]");
  const input = filters.querySelector("input");
  const rows = document.querySelectorAll("[data-category]");
  const empty = document.querySelector("#empty");
  const tag = new URLSearchParams(location.search).get("tag");
  if (tag) input.value = "#" + tag;
  let category = "";
  function clearTag() {
    const url = new URL(location.href);
    if (!url.searchParams.has("tag")) return;
    url.searchParams.delete("tag");
    history.replaceState(null, "", url);
  }
  function applyFilter() {
    const query = input.value.trim().toLowerCase();
    let count = 0;
    for (const row of rows) {
      const matches = query.startsWith("#")
        ? [...row.querySelectorAll(".post-tag")].some(el => el.textContent.toLowerCase() === query.slice(1))
        : row.textContent.toLowerCase().includes(query);
      row.hidden = (category && category !== row.dataset.category) || !matches;
      if (!row.hidden) count++;
    }
    empty.hidden = count > 0;
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === category)));
  }
  buttons.forEach(b => b.addEventListener("click", () => {
    category = b.dataset.filter;
    if (!category && input.value.startsWith("#")) {
      input.value = "";
      clearTag();
    }
    applyFilter();
  }));
  input.addEventListener("input", () => {
    clearTag();
    applyFilter();
  });
  empty.querySelector("button").addEventListener("click", () => {
    input.value = "";
    clearTag();
    buttons[0].click();
    input.focus();
  });
  filters.hidden = false;
  applyFilter();
}
