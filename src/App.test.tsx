import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App";

describe("App", () => {
  it("整页能渲染出来,主标题在", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("装进一个终端");
  });
});
