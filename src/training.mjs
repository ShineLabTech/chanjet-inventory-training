import { readFileSync } from "node:fs";
import { renderResult } from "./inventory-cli.mjs";
const file = process.argv[2];
if (!file) {
  console.log("请打开 https://start.apiai.work/training/inventory ，使用飞书登录，点击查询并下载。再运行 npm run training -- 文件路径 查看本次下载。");
} else {
  try {
    const x = JSON.parse(readFileSync(file, "utf8"));
    if (x.source !== "live" || !Number.isFinite(Date.parse(x.queried_at)) ||
      !Array.isArray(x.classes) || x.classes.length !== 1 || x.classes[0] !== "0602" ||
      !Number.isSafeInteger(x.matched_count) || x.matched_count < 0 || x.source_count !== x.matched_count ||
      !(x.request_id === null || (typeof x.request_id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(x.request_id))) ||
      !Array.isArray(x.items) || x.items.length !== Math.min(x.matched_count, 10) ||
      x.items.length !== x.shown_count || new Set(x.items.map(r=>r.id)).size !== x.items.length ||
      x.items.some(r=>!Number.isSafeInteger(r.id) || r.id <= 0 || typeof r.name !== "string" ||
        typeof r.code !== "string" || !r.code || r.class_code !== "0602" || !["正常","停用"].includes(r.status)))
      throw new Error("invalid");
    x.queried_at = new Date(x.queried_at).toISOString();
    console.log("本地文件预览（按下载时的查询时间显示）");
    console.log(renderResult(x).replace(/^实时查询/, "文件查询时间"));
  } catch {
    console.error("文件不可读或不符合培训结果格式，请核对路径并重新下载。");
    process.exitCode = 1;
  }
}
