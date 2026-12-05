import { afterEach, describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { ScrollProgressBar } from "./ScrollProgressBar";

/** 让 jsdom 报告指定的页面高度、视口高度与滚动位置 */
function setPage(scrollHeight: number, clientHeight: number, scrollY: number) {
  Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: scrollHeight });
  Object.defineProperty(document.documentElement, "clientHeight", { configurable: true, value: clientHeight });
  Object.defineProperty(window, "scrollY", { configurable: true, value: scrollY });
}

const bar = (c: HTMLElement) => c.querySelector<HTMLElement>("[aria-hidden] > div")!;

afterEach(() => {
  vi.unstubAllGlobals();
});

// #12:FAQ 展开、排障演练出现都会让页面变长,但不触发 scroll / resize,
// 进度条要等下一次滚动才对。需要观察页面本身的尺寸变化
describe("页面高度变化时进度条要更新(#12)", () => {
  it("内容变长后,不用滚动进度条也会重算", async () => {
    const observed: { cb: ResizeObserverCallback; targets: Element[] }[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        targets: Element[] = [];
        constructor(public cb: ResizeObserverCallback) {
          observed.push(this);
        }
        observe(el: Element) {
          this.targets.push(el);
        }
        unobserve() {}
        disconnect() {}
      },
    );

    setPage(1400, 600, 400); // 400 / (1400-600) = 50%
    const { container } = render(<ScrollProgressBar />);
    await waitFor(() => expect(bar(container).style.transform).toBe("scaleX(0.5)"));

    expect(observed.length).toBeGreaterThan(0);
    expect(observed[0]!.targets).toContain(document.body);

    setPage(2600, 600, 400); // 内容变长:400 / 2000 = 20%,没有滚动
    observed[0]!.cb([], observed[0] as unknown as ResizeObserver);
    await waitFor(() => expect(bar(container).style.transform).toBe("scaleX(0.2)"));
  });
});
