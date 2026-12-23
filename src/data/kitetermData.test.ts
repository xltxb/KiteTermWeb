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

  // 直接用 pnpm tauri build 打出来的包不含 kite 命令行,MCP 接入用不了
  it("安装工具链的步骤排在克隆构建之前,且用会打包 kite 的 tauri:build", () => {
    for (const d of DOWNLOADS) {
      const last = d.commands[d.commands.length - 1]!;
      expect(last.command).toMatch(/pnpm tauri:build$/);
    }
  });
});

// #13 审查意见:干净的 macOS 没有 Homebrew,直接 brew install 会 command not found
describe("macOS 用到 Homebrew 前先安装它", () => {
  it("第一次用 brew 之前,有一步安装 Homebrew", () => {
    const cmds = DOWNLOADS.find((d) => d.id === "macos")!.commands.map((c) => c.command);
    const firstBrewUse = cmds.findIndex((c) => /(^|[;&|]\s*)brew\s/.test(c));
    expect(firstBrewUse).toBeGreaterThanOrEqual(0);
    const installer = cmds.findIndex((c) => c.includes("Homebrew/install"));
    expect(installer).toBeGreaterThanOrEqual(0);
    expect(installer).toBeLessThan(firstBrewUse);
  });
});
