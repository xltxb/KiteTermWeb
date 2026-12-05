import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HeroSection } from "./HeroSection";

// #6:开了云同步,凭据会以密文上传;首屏不能说「只留在你的设备上」
describe("首屏文案(#6)", () => {
  it("不承诺凭据只留在设备上,而是如实说明端到端加密", () => {
    const { container } = render(<HeroSection />);
    expect(container.textContent).not.toContain("只留在你的设备上");
    expect(container.textContent).toMatch(/密文/);
  });
});

// #11:role=tablist 的标签页要支持 ARIA 规定的键盘交互
describe("终端演示标签页的键盘导航(#11)", () => {
  it("只有选中的标签在 Tab 顺序里", () => {
    render(<HeroSection />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1]);
  });

  it("方向键、Home、End 切换标签并移动焦点", async () => {
    const user = userEvent.setup();
    render(<HeroSection />);
    const [ssh, ai, sftp] = screen.getAllByRole("tab");
    ssh!.focus();
    await user.keyboard("{ArrowRight}");
    expect(ai!.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(ai);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(sftp);
    await user.keyboard("{ArrowRight}"); // 末尾再往右回到第一个
    expect(document.activeElement).toBe(ssh);
    await user.keyboard("{ArrowLeft}"); // 开头再往左到最后一个
    expect(document.activeElement).toBe(sftp);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(ssh);
    expect(ssh!.getAttribute("aria-selected")).toBe("true");
  });
});
