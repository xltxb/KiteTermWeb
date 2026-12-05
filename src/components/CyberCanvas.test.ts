import { describe, expect, it } from "vitest";
import { shouldReseed } from "./CyberCanvas";

// #8:手机滚动时地址栏收起 / 展开会触发 resize,只是高度变了一点。
// 每次都重新随机生成粒子,背景就会整体跳一下
describe("什么时候重新生成背景粒子(#8)", () => {
  it("第一次绘制要生成", () => {
    expect(shouldReseed(null, { width: 390, height: 664 })).toBe(true);
  });
  it("地址栏伸缩(宽度不变,高度变化十几个百分点)不重新生成", () => {
    expect(shouldReseed({ width: 390, height: 664 }, { width: 390, height: 744 })).toBe(false);
    expect(shouldReseed({ width: 390, height: 744 }, { width: 390, height: 664 })).toBe(false);
  });
  it("宽度变了(转屏、拖窗口)要重新生成", () => {
    expect(shouldReseed({ width: 390, height: 744 }, { width: 844, height: 390 })).toBe(true);
    expect(shouldReseed({ width: 1440, height: 900 }, { width: 1200, height: 900 })).toBe(true);
  });
  it("高度变化很大时也要重新生成,否则粒子分布太稀或太密", () => {
    expect(shouldReseed({ width: 1440, height: 900 }, { width: 1440, height: 400 })).toBe(true);
  });
});
