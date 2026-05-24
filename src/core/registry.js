/**
 * 功能注册中心
 * 
 * 这是「插件化」架构的核心。每个功能都是一个独立模块，
 * 在这里注册一下就会自动出现在主界面。
 * 
 * 以后想加新功能（比如「倒数日」「两日期相差」「N 天后是哪天」），
 * 步骤就三步：
 *   1. 在 src/features/ 下新建一个文件，导出 default 一个 feature 对象
 *   2. 在这里 import 进来
 *   3. push 到 features 数组里
 * 
 * 不用动其他任何代码。
 */

import daysFromToday from "../features/daysFromToday.js";

/**
 * Feature 对象的形状（"接口"）：
 * {
 *   id: string,           // 唯一标识
 *   title: string,        // 标题
 *   hint?: string,        // 右上角小提示
 *   mount: (el) => void,  // 把功能挂到指定 DOM 节点上
 * }
 */
export const features = [
  daysFromToday,
  // 未来：
  // import countdownDay from "../features/countdownDay.js";  → 倒数日
  // import dateDiff from "../features/dateDiff.js";          → 两日期相差
  // import dateOffset from "../features/dateOffset.js";      → N天后是哪天
];
