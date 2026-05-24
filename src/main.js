/**
 * 应用入口
 * 
 * 极简：只负责把注册过的 features 全部挂载到 #feature-stage 上。
 * 加新功能不用动这里。
 */

import { features } from "./core/registry.js";

const stage = document.getElementById("feature-stage");

if (!stage) {
  console.error("找不到 #feature-stage");
} else {
  features.forEach((feature, i) => {
    try {
      feature.mount(stage);
    } catch (e) {
      console.error(`挂载功能 [${feature.id}] 失败：`, e);
    }
  });
}
