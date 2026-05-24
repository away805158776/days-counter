/**
 * 日期计算 —— 纯函数，无副作用
 * 
 * 这里只放「逻辑」，不碰 DOM、不碰 storage。
 * 这样的好处：
 *   1. 以后想搬到 Node.js 后端，直接复制就能用
 *   2. 想写单元测试，没有 DOM 依赖，特别好测
 *   3. UI 怎么改，逻辑都不用动
 */

/**
 * 计算从指定日期到「今天」过去了多少天
 * @param {string} dateStr - YYYY-MM-DD 格式
 * @param {Date} [now] - 可选，注入"今天"，便于测试
 * @returns {{
 *   days: number,           // 整数天数，过去为正，未来为负
 *   direction: 'past' | 'future' | 'today',
 *   inputDate: Date,
 *   today: Date,
 *   weeks: number,          // 周数（向下取整）
 *   months: number,         // 月数（近似，按 30.44 计算）
 *   years: number,          // 年数（近似，按 365.25 计算）
 * }}
 */
export function daysFrom(dateStr, now = new Date()) {
  if (!dateStr) throw new Error("缺少日期");

  // 用本地时区的午夜，避免时区把日子算错一天
  const input = parseLocalDate(dateStr);
  const today = atMidnight(now);

  const msPerDay = 24 * 60 * 60 * 1000;
  const diffMs = today.getTime() - input.getTime();
  const days = Math.round(diffMs / msPerDay);

  return {
    days: Math.abs(days),
    rawDays: days,
    direction: days > 0 ? "past" : days < 0 ? "future" : "today",
    inputDate: input,
    today,
    weeks: Math.floor(Math.abs(days) / 7),
    months: Math.floor(Math.abs(days) / 30.44),
    years: Math.floor(Math.abs(days) / 365.25),
  };
}

/**
 * 解析 YYYY-MM-DD 为本地时区午夜
 * 避免直接 new Date("2020-01-01") 会按 UTC 解析的坑
 */
export function parseLocalDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

/** 把任意 Date 截成当天午夜 */
export function atMidnight(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

/** 格式化为 YYYY-MM-DD，给 input[type=date] 用 */
export function toDateInputValue(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 格式化为「2024年3月15日 · 周五」中文展示 */
export function formatDateCN(d) {
  const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 · ${weekdays[d.getDay()]}`;
}
