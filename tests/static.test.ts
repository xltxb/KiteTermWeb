// @vitest-environment node
// 只读配置文件与样式表的文本,不需要 DOM
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

/** 取 CSS 里某个选择器(精确匹配开头)的声明块,去掉注释 —— 只看真正生效的声明 */
function cssBlock(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`找不到 ${selector}`);
  return css.slice(start, css.indexOf("}", start)).replace(/\/\*[\s\S]*?\*\//g, "");
}

// #7:连续两次推送 main 时,后一次不能中断前一次正在进行的生产发布
describe("部署工作流(#7)", () => {
  it("不取消进行中的发布", () => {
    const yml = read(".github/workflows/deploy.yml");
    expect(yml).toMatch(/cancel-in-progress:\s*false/);
  });
});

// #9:入场完成后不该长期占着合成层;卡片的背景模糊在不透明背景上看不出,却很耗性能
describe("渲染性能(#9)", () => {
  const css = read("src/index.css");
  it("显现后释放 will-change", () => {
    expect(cssBlock(css, ".reveal.is-visible")).toMatch(/will-change:\s*auto/);
  });
  it("卡片不使用 backdrop-filter", () => {
    expect(cssBlock(css, ".glow-card")).not.toMatch(/backdrop-filter\s*:/);
  });
});
