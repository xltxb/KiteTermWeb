import { describe, expect, it } from "vitest";
import { DOWNLOADS } from "./kitetermData";

/** 一个平台的全部命令拼成一段,方便检查「装没装齐」 */
const allCommands = (id: string) =>
  DOWNLOADS.find((d) => d.id === id)!.commands.map((c) => c.command).join("\n");

// #5:下载区的命令要在干净机器上跑得通 —— 「克隆并构建」用到的 pnpm、Node.js
// 必须在前面的步骤里装上
describe("下载区构建命令(#5)", () => {
  it.each(["macos", "windows"])("%s:装了 Rust、Node.js 与 pnpm", (id) => {
    const cmds = allCommands(id).toLowerCase();
    expect(cmds).toMatch(/rustup/);
    expect(cmds).toMatch(/node/);
    expect(cmds).toMatch(/install[^\n]*pnpm|pnpm\.pnpm/);
  });

  it("Windows:VS BuildTools 带上 C++ 工作负载,否则 Rust 找不到 link.exe", () => {
    expect(allCommands("windows")).toContain("Microsoft.VisualStudio.Workload.VCTools");
  });

  it("安装工具链的步骤排在克隆构建之前", () => {
    for (const d of DOWNLOADS) {
      const last = d.commands[d.commands.length - 1]!;
      expect(last.command).toContain("pnpm tauri build");
    }
  });
});
