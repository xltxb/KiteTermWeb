import { describe, expect, it } from "vitest";
import { FEATURES } from "./kitetermData";

// 大屏三列、wide 占两列:按顺序排下去,每一行都要正好凑满 3 格,不能有落单的卡片
describe("核心能力 Bento 网格", () => {
  it("大屏三列下每一行都排满", () => {
    let row = 0;
    for (const f of FEATURES) {
      const span = f.size === "wide" ? 2 : 1;
      if (row + span > 3) throw new Error(`${f.id} 放不进当前行,上一行会留空`);
      row = (row + span) % 3;
    }
    expect(row).toBe(0);
  });

  it("平板两列下卡片数为偶数", () => {
    expect(FEATURES.length % 2).toBe(0);
  });
});
