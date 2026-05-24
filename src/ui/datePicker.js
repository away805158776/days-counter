/**
 * 自定义日历选择器 —— 可复用 UI 组件
 *
 * 两种输入方式，怎么顺手怎么来：
 *   1. 直接在框里敲，如 2026-05-24（也认 / 和 . 分隔，或纯 8 位数字）
 *      —— 只允许数字和分隔符，敲不进乱七八糟的东西
 *   2. 点右边的日历图标，弹出日历点选
 *
 * 用法：
 *   const picker = createDatePicker({
 *     value: "2026-05-24",          // 可选，初始值 YYYY-MM-DD
 *     placeholder: "如 2026-05-24",  // 可选
 *     onChange: (val) => { ... },   // 值变化时回调，val 为 YYYY-MM-DD 或 ""
 *   });
 *   host.appendChild(picker.el);
 *   picker.getValue();              // 读当前值
 *   picker.setValue("2026-01-01");  // 程序化设置（会触发 onChange）
 */

import { parseLocalDate, toDateInputValue, atMidnight } from "../core/dateMath.js";

const WEEK_CN = ["日", "一", "二", "三", "四", "五", "六"];

// 日历图标（内联 SVG，跟随 currentColor 变色）
const CAL_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none"
  stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect x="3" y="4.5" width="18" height="16" rx="3"/>
  <path d="M3 9h18M8 2.5v4M16 2.5v4"/>
</svg>`;

/**
 * 把用户敲的文本解析成 Date。
 * 接受 2026-05-24 / 2026/5/24 / 2026.5.24 / 20260524。
 * 解析失败或不是真实存在的日期 → 返回 null。
 */
function parseTyped(str) {
  const s = str.trim();
  if (!s) return null;

  let y, m, d;
  if (/^\d{8}$/.test(s)) {
    y = +s.slice(0, 4); m = +s.slice(4, 6); d = +s.slice(6, 8);
  } else {
    const parts = s.split(/[^\d]+/).filter(Boolean);
    if (parts.length !== 3) return null;
    [y, m, d] = parts.map(Number);
  }

  if (!y || !m || !d) return null;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;

  const date = new Date(y, m - 1, d);
  // 校验是真实日期（比如 2 月 30 日会被 JS 滚到 3 月，这里挡掉）
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

export function createDatePicker({ value = "", placeholder = "如 2026-05-24", onChange } = {}) {
  const today = atMidnight(new Date());
  let selected = value ? parseLocalDate(value) : null;
  let viewYear = (selected ?? today).getFullYear();
  let viewMonth = (selected ?? today).getMonth();

  // ---------- DOM 骨架 ----------
  const root = document.createElement("div");
  root.className = "dp";

  const field = document.createElement("div");
  field.className = "dp__field";

  const input = document.createElement("input");
  input.type = "text";
  input.className = "dp__input";
  input.placeholder = placeholder;
  input.inputMode = "numeric";
  input.autocomplete = "off";
  input.spellcheck = false;
  if (selected) input.value = formatInput(selected);

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "dp__toggle";
  toggle.setAttribute("aria-label", "打开日历");
  toggle.setAttribute("aria-haspopup", "dialog");
  toggle.innerHTML = CAL_ICON;

  field.append(input, toggle);

  const pop = document.createElement("div");
  pop.className = "dp__pop";
  pop.setAttribute("role", "dialog");
  pop.hidden = true;

  root.append(field, pop);

  function formatInput(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  }

  // ---------- 渲染日历面板 ----------
  function renderCalendar() {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    let cells = "";
    // 开头补空格：让 1 号对齐到正确的星期
    for (let i = 0; i < firstWeekday; i++) {
      cells += `<span class="dp__cell dp__cell--blank"></span>`;
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      const isToday = date.getTime() === today.getTime();
      const isSelected =
        selected &&
        date.getFullYear() === selected.getFullYear() &&
        date.getMonth() === selected.getMonth() &&
        date.getDate() === selected.getDate();
      const cls = [
        "dp__cell",
        "dp__day",
        isToday ? "dp__day--today" : "",
        isSelected ? "dp__day--selected" : "",
      ]
        .filter(Boolean)
        .join(" ");
      cells += `<button type="button" class="${cls}" data-day="${d}">${d}</button>`;
    }
    // 结尾补空格：固定凑满 6 行（42 格），这样切换月份时面板高度永远一致，不再忽大忽小
    const trailing = 42 - (firstWeekday + daysInMonth);
    for (let i = 0; i < trailing; i++) {
      cells += `<span class="dp__cell dp__cell--blank"></span>`;
    }

    pop.innerHTML = `
      <div class="dp__head">
        <button type="button" class="dp__nav" data-nav="prev-year" aria-label="上一年">«</button>
        <button type="button" class="dp__nav" data-nav="prev-month" aria-label="上个月">‹</button>
        <div class="dp__title">${viewYear} 年 ${viewMonth + 1} 月</div>
        <button type="button" class="dp__nav" data-nav="next-month" aria-label="下个月">›</button>
        <button type="button" class="dp__nav" data-nav="next-year" aria-label="下一年">»</button>
      </div>
      <div class="dp__weekdays">
        ${WEEK_CN.map((w) => `<span class="dp__weekday">${w}</span>`).join("")}
      </div>
      <div class="dp__grid">${cells}</div>
      <div class="dp__foot">
        <button type="button" class="dp__today" data-nav="today">回到今天</button>
      </div>
    `;
  }

  // ---------- 行为 ----------
  function open() {
    if (selected) { viewYear = selected.getFullYear(); viewMonth = selected.getMonth(); }
    renderCalendar();
    pop.hidden = false;
    toggle.classList.add("dp__toggle--open");
    document.addEventListener("click", onOutside, true);
    document.addEventListener("keydown", onKey);
  }

  function close() {
    pop.hidden = true;
    toggle.classList.remove("dp__toggle--open");
    document.removeEventListener("click", onOutside, true);
    document.removeEventListener("keydown", onKey);
  }

  function onOutside(e) {
    if (!root.contains(e.target)) close();
  }

  function onKey(e) {
    if (e.key === "Escape") close();
  }

  // 选中一个值（来自点选或输入），统一走这里
  function commit(date, { syncInput = true } = {}) {
    selected = date;
    if (syncInput) input.value = date ? formatInput(date) : "";
    input.classList.remove("dp__input--invalid");
    if (onChange) onChange(date ? toDateInputValue(date) : "");
  }

  // ---- 输入框交互 ----
  // 自动补横杠：用户只管敲数字，把它格式化成 YYYY-MM-DD
  // 这样用户不用纠结"要不要打横杠""月份要不要补零"
  function autoFormat(raw) {
    const digits = raw.replace(/\D/g, "").slice(0, 8); // 只留数字，最多 8 位
    let out = digits.slice(0, 4);
    if (digits.length > 4) out += "-" + digits.slice(4, 6);
    if (digits.length > 6) out += "-" + digits.slice(6, 8);
    return { masked: out, digits };
  }

  input.addEventListener("input", () => {
    const { masked, digits } = autoFormat(input.value);
    input.value = masked; // 边敲边把横杠补上

    if (digits.length === 8) {
      const parsed = parseTyped(masked);
      if (parsed) {
        commit(parsed, { syncInput: false });
        if (!pop.hidden) { viewYear = parsed.getFullYear(); viewMonth = parsed.getMonth(); renderCalendar(); }
      } else {
        input.classList.add("dp__input--invalid"); // 凑齐 8 位但日期不存在（如 2026-13-40）
      }
    } else {
      input.classList.remove("dp__input--invalid"); // 还没敲完，先不报错
      if (digits.length === 0) commit(null, { syncInput: false });
    }
  });

  // 失焦/回车时整理格式
  input.addEventListener("blur", normalize);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { normalize(); close(); }
  });

  function normalize() {
    const parsed = parseTyped(input.value);
    if (parsed) commit(parsed);
    else if (input.value.trim() === "") commit(null);
    else input.value = selected ? formatInput(selected) : ""; // 没敲完或无效则回退
    input.classList.remove("dp__input--invalid");
  }

  // ---- 日历交互 ----
  // 点输入框 / 聚焦 → 自动弹日历（也仍可继续打字）
  input.addEventListener("focus", () => { if (pop.hidden) open(); });

  toggle.addEventListener("click", () => {
    if (pop.hidden) { open(); input.focus(); } else close();
  });

  pop.addEventListener("click", (e) => {
    const navBtn = e.target.closest("[data-nav]");
    if (navBtn) {
      const nav = navBtn.dataset.nav;
      if (nav === "prev-year") viewYear--;
      else if (nav === "next-year") viewYear++;
      else if (nav === "prev-month") { if (--viewMonth < 0) { viewMonth = 11; viewYear--; } }
      else if (nav === "next-month") { if (++viewMonth > 11) { viewMonth = 0; viewYear++; } }
      else if (nav === "today") { viewYear = today.getFullYear(); viewMonth = today.getMonth(); }
      renderCalendar();
      return;
    }
    const dayBtn = e.target.closest("[data-day]");
    if (dayBtn) {
      commit(new Date(viewYear, viewMonth, Number(dayBtn.dataset.day)));
      close();
    }
  });

  return {
    el: root,
    getValue: () => (selected ? toDateInputValue(selected) : ""),
    setValue: (val) => {
      const date = val ? parseLocalDate(val) : null;
      commit(date);
      if (date && !pop.hidden) { viewYear = date.getFullYear(); viewMonth = date.getMonth(); renderCalendar(); }
    },
  };
}
