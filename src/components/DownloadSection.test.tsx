import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DownloadSection } from "./DownloadSection";
import { INSTALLERS_RELEASED } from "../data/kitetermData";

// #10:安装包没发布时,按钮不能是「下载 .dmg」链接、点进去却是空的 Releases 页
describe.runIf(!INSTALLERS_RELEASED)("安装包未发布时的按钮(#10)", () => {
  it("不是可点的下载链接,而是置灰的「即将发布」", () => {
    render(<DownloadSection />);
    expect(screen.queryByRole("link", { name: /下载 \.(dmg|msi)/ })).toBeNull();
    const pending = screen.getByText(/安装包即将发布/);
    expect(pending.closest("[aria-disabled='true']")).not.toBeNull();
  });
});

// #11:平台切换同样要支持方向键
describe("平台标签页的键盘导航(#11)", () => {
  it("只有选中的平台在 Tab 顺序里,方向键切换", async () => {
    const user = userEvent.setup();
    render(<DownloadSection />);
    const tabs = screen.getAllByRole("tab");
    const selected = tabs.find((t) => t.getAttribute("aria-selected") === "true")!;
    const other = tabs.find((t) => t !== selected)!;
    expect(selected.tabIndex).toBe(0);
    expect(other.tabIndex).toBe(-1);
    selected.focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(other);
    expect(other.getAttribute("aria-selected")).toBe("true");
  });
});
