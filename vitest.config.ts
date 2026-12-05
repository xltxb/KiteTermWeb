import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

// 在构建配置之上加测试配置:jsdom 渲染组件,setup 里补 jsdom 缺的浏览器接口
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      include: ["src/**/*.test.{ts,tsx}", "tests/**/*.test.ts"],
    },
  }),
);
