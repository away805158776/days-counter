/**
 * 功能：这个日期距今多少天
 * 
 * 这是一个标准 Feature 模块。结构上：
 *   - render(): 返回 HTML 字符串，描述这个功能长什么样
 *   - mount(el): 把 HTML 渲染到 el 里，并绑定事件
 * 
 * 以后做新功能照抄这个模板就行。
 */

import { daysFrom, toDateInputValue, formatDateCN } from "../core/dateMath.js";
import { createDatePicker } from "../ui/datePicker.js";

const STORAGE_KEY = "days-counter.lastDate";

function render() {
  return `
    <article class="feature-card" data-feature="days-from-today">
      <header class="feature-card__header">
        <h2 class="feature-card__title">距今多少天</h2>
      </header>

      <div class="field">
        <label class="field__label">选择一个日期</label>
        <div class="dp-mount"></div>
        <div class="chips" role="group" aria-label="快捷日期">
          <button class="chip" data-quick="-7">一周前</button>
          <button class="chip" data-quick="-30">一个月前</button>
          <button class="chip" data-quick="-100">100 天前</button>
          <button class="chip" data-quick="-365">一年前</button>
        </div>
      </div>

      <div class="result result--empty" id="dft-result">
        选个日期，看看时间走了多远
      </div>
    </article>
  `;
}

function mount(host) {
  host.insertAdjacentHTML("beforeend", render());

  const card = host.querySelector('[data-feature="days-from-today"]');
  const result = card.querySelector("#dft-result");
  const chips = card.querySelectorAll(".chip");

  // 自定义日历选择器：选中即计算
  const picker = createDatePicker({
    value: localStorage.getItem(STORAGE_KEY) || "",
    placeholder: "点这里选，或直接输入日期",
    onChange: update,
  });
  card.querySelector(".dp-mount").appendChild(picker.el);

  // 有历史值时立即算一次
  if (picker.getValue()) update();

  // 快捷芯片：算出相对今天的日期，塞给选择器
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const offsetDays = parseInt(chip.dataset.quick, 10);
      const d = new Date();
      d.setDate(d.getDate() + offsetDays);
      picker.setValue(toDateInputValue(d));
    });
  });

  function update() {
    const value = picker.getValue();
    if (!value) {
      result.className = "result result--empty";
      result.textContent = "选个日期，看看时间走了多远";
      return;
    }

    try {
      const r = daysFrom(value);
      localStorage.setItem(STORAGE_KEY, value);

      const directionWord = {
        past: "距今已过",
        future: "距今还有",
        today: "就是",
      }[r.direction];

      const unitWord = r.direction === "today" ? "今天" : "天";

      result.className = "result";
      result.innerHTML = `
        ${
          r.direction === "today"
            ? `<div class="result__number">今天</div>`
            : `
              <div class="result__caption">${directionWord}</div>
              <div class="result__number">${r.days.toLocaleString()}</div>
              <div class="result__unit">${unitWord}</div>
            `
        }
        <div class="result__caption">
          <strong>${formatDateCN(r.inputDate)}</strong>
        </div>
        ${
          r.days >= 7
            ? `
          <div class="result__meta">
            ${r.weeks > 0 ? metaItem("周", r.weeks) : ""}
            ${r.months > 0 ? metaItem("个月", r.months) : ""}
            ${r.years > 0 ? metaItem("年", r.years) : ""}
          </div>
        `
            : ""
        }
      `;
    } catch (e) {
      result.className = "result result--empty";
      result.textContent = "日期格式不对";
    }
  }

  function metaItem(label, value) {
    return `
      <div class="result__meta-item">
        <span>约 ${label}</span>
        <span class="result__meta-value">${value.toLocaleString()}</span>
      </div>
    `;
  }
}

export default {
  id: "days-from-today",
  title: "距今多少天",
  mount,
};
