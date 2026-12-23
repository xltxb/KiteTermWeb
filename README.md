# KiteTerm 官网

[KiteTerm](https://github.com/xltxb/KiteTerm) 的产品官网,React 19 + TypeScript + Vite + Tailwind CSS + Lucide React。

## 结构

```
index.html                         Vite 入口
public/                            原样复制到产物根目录
  CNAME                            记录自定义域名(Actions 部署时 GitHub 不读它,见下文「部署」)
  img/                             品牌图标(取自 KiteTerm 仓库 desktop/src-tauri/icons/)
src/
  data/kitetermData.ts             全部文案与数据:指标、Bento 卡片、开发中事项、AI Agent 演示、MCP 配置、性能基准、下载命令、FAQ
  hooks/useScrollReveal.ts         滚动显现、数字递增、prefers-reduced-motion
  hooks/useStepper.ts              按固定间隔逐步推进的计数(日志流、Agent 步骤演示)
  lib/clipboard.ts                 复制到剪贴板(含非安全上下文的兜底)
  components/
    ScrollProgressBar.tsx          顶部滚动进度条
    CyberCanvas.tsx                网格 + 连线粒子背景,随滚动视差
    SiteHeader.tsx / SiteFooter.tsx
    HeroSection.tsx                首屏 + 可切换标签的终端预览(打字机输出)
    MetricsBar.tsx                 核心指标,进入视口时数字递增
    BentoFeatures.tsx              核心能力 Bento 网格 + 「开发中」一栏
    AgentSection.tsx               AI 分步执行演示(可点批准 / 拒绝)+ kite 命令行 / MCP 接入与配置片段
    WorkflowShowcase.tsx           日志流 + AI 一键排障演练;端口转发对比
    BenchmarkSection.tsx           性能基准对比(没有实测数据时不展示)
    DownloadSection.tsx            macOS / Windows 切换,一键复制命令
    FaqSection.tsx                 折叠问答
    Reveal.tsx / SectionHeading.tsx  通用包装
  index.css                        设计令牌(@theme)与光效、动效样式
```

## 开发

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm typecheck    # tsc 严格模式
pnpm lint         # ESLint,含 react-hooks 依赖检查,0 警告
pnpm build        # 产物在 dist/
pnpm preview      # 预览构建产物
```

## 部署

`.github/workflows/deploy.yml` 在推送到 main 时构建并发布到 GitHub Pages。仓库 Settings → Pages 需要:

- **Source**:「GitHub Actions」。原先的「从分支直接发布」会把未构建的源码发上去,页面会是空白。
- **Custom domain**:`www.kiteterm.com`。**用 Actions 部署时 GitHub 会忽略 `CNAME` 文件**,
  域名只认这里的设置;它为空时访问域名会得到 GitHub 的 404「There isn't a GitHub Pages site here」。
- **Enforce HTTPS**:勾选。证书由 GitHub 签发,要求域名 DNS 直接指向 GitHub ——
  Cloudflare 上 `www` 的 CNAME 指向 `xltxb.github.io` 且设为「仅 DNS」;开着代理时 GitHub 签不了证书。

构建用相对路径(`vite.config.ts` 的 `base: "./"`),所以没有自定义域名时,在
`xltxb.github.io/KiteTermWeb/` 子路径下同样能正常打开。

## 维护提示

- 所有文案与数字都在 `src/data/kitetermData.ts`,组件只负责呈现。
- 功能描述以 KiteTerm 仓库 README 的「功能对照(PRD F1–F10)」为准,产品有变更时同步更新。
- 发布安装包后把 `INSTALLERS_RELEASED` 改为 `true`,下载按钮会去掉「尚未发布」提示。
- **性能基准目前是示意数据,整个区块与导航入口都不展示**:拿到实测结果后替换 `BENCHMARKS` 的数字,并把
  `BENCHMARK_IS_PLACEHOLDER` 改为 `false`,区块会自动出现。
- Bento 卡片宽窄要凑满整行(大屏三列),`src/data/features.test.ts` 会检查;加卡片时注意搭配。
- 手机端与团队空间在 KiteTerm 仓库里标为开发中,放在 `ROADMAP`;上线后移进 `FEATURES`。
- MCP 配置片段取自 KiteTerm 仓库 `docs/design/2026-12-11-local-cli-mcp-design.md`「各工具配置示例」,客户端格式变了要同步。
- 统一堡垒机与集中凭证网关尚在规划中,FAQ 里如实写明;上线后再补进功能区。
