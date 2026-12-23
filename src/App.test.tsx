import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App";
import { BENCHMARK_IS_PLACEHOLDER } from "./data/kitetermData";

describe("App", () => {
  it("整页能渲染出来,主标题在", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("装进一个终端");
  });

  it("性能基准没有实测数据时,区块与导航入口都不出现", () => {
    const { container } = render(<App />);
    const shown = BENCHMARK_IS_PLACEHOLDER ? 0 : 1;
    expect(container.querySelectorAll("#benchmark")).toHaveLength(shown);
    expect(container.querySelectorAll('header a[href="#benchmark"]').length > 0).toBe(shown === 1);
    expect(container.querySelectorAll('footer a[href="#benchmark"]').length > 0).toBe(shown === 1);
  });
});
