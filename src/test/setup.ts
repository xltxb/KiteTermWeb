import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// 每个测试后卸载渲染的组件
afterEach(() => cleanup());

// jsdom 没有 matchMedia;usePrefersReducedMotion 要用。默认「不减少动态效果」。
// 声明为 node 环境的测试文件(只读文本的那些)没有 window,跳过
if (typeof window !== "undefined" && !window.matchMedia) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}
