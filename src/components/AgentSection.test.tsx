import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AgentSection } from "./AgentSection";
import { AGENT_STEPS } from "../data/kitetermData";

// 减少动态效果时步骤直接全部出现,便于断言最终状态
beforeEach(() => {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (q: string) =>
      ({
        matches: q.includes("reduce"),
        media: q,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
});

describe("AI Agent 区块", () => {
  it("只读步骤自动执行,写操作停下来等批准", () => {
    render(<AgentSection />);
    const readonly = AGENT_STEPS.filter((s) => s.mode === "readonly").length;
    expect(screen.getAllByText("只读 · 自动执行")).toHaveLength(readonly);
    expect(screen.getByText("需要你批准")).toBeTruthy();
    expect(screen.getByRole("button", { name: /批准执行/ })).toBeTruthy();
  });

  it("拒绝后不执行,任务交回给用户", async () => {
    const user = userEvent.setup();
    render(<AgentSection />);
    await user.click(screen.getByRole("button", { name: /拒绝/ }));
    expect(screen.getByText(/已拒绝/)).toBeTruthy();
    expect(screen.getByText(/没有改动服务器/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /批准执行/ })).toBeNull();
  });

  it("三家编码 Agent 的配置可切换", async () => {
    const user = userEvent.setup();
    render(<AgentSection />);
    expect(screen.getByRole("tabpanel").textContent).toContain('"timeout": 600000');
    await user.click(screen.getByRole("tab", { name: "Codex" }));
    expect(screen.getByRole("tabpanel").textContent).toContain("tool_timeout_sec = 600");
  });
});
