const key = "expenses-v1";
const form = document.querySelector("form");
const list = document.querySelector("ul");
const amount = document.querySelector("#amount");
const date = document.querySelector("#date");
const category = document.querySelector("#category");
const note = document.querySelector("#note");
const error = document.querySelector("#error");
const currency = new Intl.NumberFormat("zh-CN", { minimumFractionDigits: 2 });
const money = cents => "¥" + currency.format(cents / 100);
let entries = [];

function today() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function render() {
  const sum = entries.reduce((total, item) => total + item.cents, 0);
  document.querySelector("#total").textContent = money(sum);
  document.querySelector("#stats").textContent = "共 " + entries.length + " 笔支出";
  document.querySelector("#empty").hidden = entries.length > 0;
  list.replaceChildren();
  for (const item of entries) {
    const row = document.createElement("li");
    const info = document.createElement("div");
    const details = document.createElement("small");
    info.textContent = item.note || item.category;
    details.textContent = item.date + (item.note ? " · " + item.category : "");
    info.append(details);
    const price = document.createElement("b");
    price.textContent = money(item.cents);
    const remove = document.createElement("button");
    remove.textContent = "删除";
    remove.onclick = () => {
      if (confirm("确定删除这笔 " + money(item.cents) + " 的支出吗？")) {
        save(entries.filter(entry => entry !== item));
      }
    };
    row.append(info, price, remove);
    list.append(row);
  }
}

function showError(message) {
  error.textContent = message;
  error.hidden = false;
}

function save(next) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    showError("保存失败，请检查浏览器存储权限和剩余空间。");
    return false;
  }
  error.hidden = true;
  entries = next;
  render();
  return true;
}

amount.oninput = () => amount.setCustomValidity("");
form.onsubmit = event => {
  event.preventDefault();
  const cents = Math.round(Number(amount.value) * 100);
  if (cents < 1) {
    amount.setCustomValidity("金额必须大于零");
    amount.reportValidity();
    return;
  }
  const item = { cents, date: date.value, category: category.value, note: note.value.trim() };
  const next = [item, ...entries].sort((a, b) => b.date.localeCompare(a.date));
  if (save(next)) {
    form.reset();
    date.value = today();
  }
};

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(data) || !data.every(item =>
      Number.isSafeInteger(item.cents) && item.cents > 0 &&
      [item.date, item.category, item.note].every(value => typeof value === "string")
    )) throw new Error("Invalid records");
    entries = data;
    error.hidden = true;
    form.querySelector("button").disabled = false;
    render();
  } catch {
    showError("无法读取本地记录，已暂停记账。请检查浏览器存储后刷新。");
    form.querySelector("button").disabled = true;
    list.replaceChildren();
  }
}

date.value = today();
load();
window.addEventListener("storage", event => {
  if (event.key === key || event.key === null) load();
});
