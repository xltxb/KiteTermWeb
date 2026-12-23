import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  Check,
  Copy,
  Eye,
  KeyRound,
  ListChecks,
  Lock,
  MonitorSmartphone,
  Plug,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  AGENT_GOAL,
  AGENT_GUARDS,
  AGENT_STEPS,
  BRIDGE_PRINCIPLES,
  KITE_DEMO,
  MCP_CLIENTS,
  MCP_TOOLS,
  type AgentStep,
  type McpClientId,
  type TerminalLine,
} from "../data/kitetermData";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { useStepper } from "../hooks/useStepper";
import { useTabList } from "../hooks/useTabList";
import { copyText } from "../lib/clipboard";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const STEP_INTERVAL_MS = 1100;
const KITE_LINE_MS = 520;

/** 微光边框的光点跟着鼠标走（见 index.css 的 .glow-card::before） */
function trackGlow(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  el.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

type Decision = "pending" | "approved" | "rejected";

function ModeBadge({ mode }: { mode: AgentStep["mode"] }) {
  return mode === "readonly" ? (
    <span className="shrink-0 rounded-md border border-cyber/30 bg-cyber/10 px-1.5 py-0.5 font-mono text-[10.5px] text-cyber">
      只读 · 自动执行
    </span>
  ) : (
    <span className="shrink-0 rounded-md border border-warn/35 bg-warn/10 px-1.5 py-0.5 font-mono text-[10.5px] text-warn">
      需要你批准
    </span>
  );
}

function StepCard({
  step,
  index,
  decision,
  onDecide,
}: {
  step: AgentStep;
  index: number;
  decision: Decision;
  onDecide: (d: Exclude<Decision, "pending">) => void;
}) {
  const needsApproval = step.mode === "approve";
  const showOutput = !needsApproval || decision === "approved";
  return (
    <li className="animate-fade-up relative pl-9">
      <span
        className={`absolute top-0.5 left-0 flex h-6 w-6 items-center justify-center rounded-md border font-mono text-[11px] ${
          needsApproval ? "border-warn/40 bg-warn/10 text-warn" : "border-cyber/35 bg-cyber/10 text-cyber"
        }`}
        aria-hidden="true"
      >
        {index + 1}
      </span>
      <p className="flex items-start gap-1.5 text-[13px] leading-relaxed text-ink-muted">
        <Sparkles size={13} className="mt-1 shrink-0 text-cyber/80" aria-hidden="true" />
        {step.intent}
      </p>
      <div
        className={`mt-2 overflow-hidden rounded-lg border bg-space/80 ${
          needsApproval && decision === "pending" ? "border-warn/40 shadow-[0_0_24px_-10px_rgb(251_191_36/0.6)]" : "border-line"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
          <code className="font-mono text-[12.5px] break-all text-ink">
            <span className="mr-1.5 select-none text-cyber">❯</span>
            {step.command}
          </code>
          <ModeBadge mode={step.mode} />
        </div>
        {showOutput && (
          <div className="space-y-0.5 px-3 py-2 font-mono text-[11.5px] leading-relaxed">
            {step.output.map((o) => (
              <div key={o} className={`break-all ${o === "failed" ? "text-err" : "text-ink-muted"}`}>
                {o}
              </div>
            ))}
          </div>
        )}
        {needsApproval && decision === "pending" && (
          <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
            <span className="mr-auto text-[11.5px] text-ink-faint">不在只读白名单，等你决定</span>
            <button
              type="button"
              onClick={() => onDecide("rejected")}
              className="btn-ghost inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs text-ink-muted"
            >
              <X size={14} aria-hidden="true" />
              拒绝
            </button>
            <button
              type="button"
              onClick={() => onDecide("approved")}
              className="btn-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
            >
              <Check size={14} aria-hidden="true" />
              批准执行
            </button>
          </div>
        )}
        {needsApproval && decision === "rejected" && (
          <div className="px-3 py-2 font-mono text-[11.5px] text-ink-faint">已拒绝 · 没有执行</div>
        )}
      </div>
    </li>
  );
}

/** 任务模式演示：进入视口后逐步出现，最后一步停下等访客批准或拒绝 */
function TaskModeCard() {
  const [ref, visible] = useScrollReveal<HTMLDivElement>({ threshold: 0.25 });
  // 每次重放换一个 key,步骤从头播放
  const [run, setRun] = useState(0);
  return (
    <div ref={ref} onMouseMove={trackGlow} className="glow-card flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-2 text-sm font-medium text-ink">
          <ListChecks size={16} className="text-cyber" aria-hidden="true" />
          任务模式 · AI 分步执行
        </div>
        <span className="font-mono text-[11px] text-ink-faint">SSH · web-1</span>
      </div>
      <div className="border-b border-line bg-space/60 px-5 py-3">
        <span className="mr-2 rounded-md border border-line-strong px-1.5 py-0.5 font-mono text-[10.5px] text-ink-faint">
          目标
        </span>
        <span className="text-sm text-ink">{AGENT_GOAL}</span>
      </div>
      <TaskSteps key={run} active={visible} onReplay={() => setRun((r) => r + 1)} />
    </div>
  );
}

function TaskSteps({ active, onReplay }: { active: boolean; onReplay: () => void }) {
  const shown = useStepper(AGENT_STEPS.length, active, STEP_INTERVAL_MS);
  const [decision, setDecision] = useState<Decision>("pending");
  const allShown = shown >= AGENT_STEPS.length;
  const finished = allShown && decision !== "pending";

  return (
    <div className="flex flex-1 flex-col">
      <ol className="min-h-[24rem] flex-1 space-y-4 p-5" aria-label="AI 执行的步骤">
        {AGENT_STEPS.slice(0, shown).map((s, i) => (
          <StepCard key={s.command} step={s} index={i} decision={decision} onDecide={setDecision} />
        ))}
      </ol>
      <div aria-live="polite" className="px-5">
        {finished && (
          <p
            className={`animate-fade-up mb-4 rounded-lg border px-3 py-2.5 text-[13px] ${
              decision === "approved" ? "border-ok/30 bg-ok/5 text-ok" : "border-line-strong bg-white/[0.02] text-ink-muted"
            }`}
          >
            {decision === "approved"
              ? "✦ 任务完成：旧进程已结束，app-api 恢复 active，502 消失。"
              : "任务已交回给你：AI 停在这一步，没有改动服务器上的任何东西。"}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3.5">
        {AGENT_GUARDS.map((g) => (
          <span key={g} className="rounded-md border border-line bg-space/60 px-2 py-1 text-[11px] text-ink-muted">
            {g}
          </span>
        ))}
        {finished && (
          <button
            type="button"
            onClick={onReplay}
            className="ml-auto inline-flex items-center gap-1 text-xs text-ink-muted hover:text-cyber"
          >
            <RotateCcw size={13} aria-hidden="true" />
            重新演示
          </button>
        )}
      </div>
    </div>
  );
}

const LINE_COLOR: Record<TerminalLine["kind"], string> = {
  prompt: "text-ink",
  output: "text-ink-muted",
  success: "text-ok",
  accent: "text-warn",
  muted: "text-ink-faint",
};

function CopySnippet({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const onCopy = async () => {
    const ok = await copyText(text);
    setState(ok ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };
  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-lg border border-line bg-space/80 px-4 py-3 pr-20 font-mono text-[11.5px] leading-relaxed text-ink-muted">
        {text}
      </pre>
      <button
        type="button"
        onClick={onCopy}
        aria-label={`复制 ${label} 配置`}
        className={`absolute top-2 right-2 inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] transition-colors ${
          state === "copied"
            ? "border-ok/40 bg-ok/10 text-ok"
            : state === "failed"
              ? "border-err/40 bg-err/10 text-err"
              : "border-line-strong bg-panel text-ink-muted hover:border-cyber/40 hover:text-cyber"
        }`}
      >
        {state === "copied" ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
        {state === "copied" ? "已复制" : state === "failed" ? "失败" : "复制"}
      </button>
      <span className="sr-only" aria-live="polite">
        {state === "copied" ? "已复制到剪贴板" : state === "failed" ? "复制失败，请手动选中复制" : ""}
      </span>
    </div>
  );
}

const CLIENT_IDS: readonly McpClientId[] = MCP_CLIENTS.map((c) => c.id);

/** kite 命令行 / MCP:终端演示 + 三家客户端的配置片段 */
function BridgeCard() {
  const [ref, visible] = useScrollReveal<HTMLDivElement>({ threshold: 0.25 });
  const shown = useStepper(KITE_DEMO.length, visible, KITE_LINE_MS);
  const [client, setClient] = useState<McpClientId>("claude");
  const tabProps = useTabList(CLIENT_IDS, client, setClient);
  const current = MCP_CLIENTS.find((c) => c.id === client) ?? MCP_CLIENTS[0]!;

  return (
    <div ref={ref} onMouseMove={trackGlow} className="glow-card flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-2 text-sm font-medium text-ink">
          <Plug size={16} className="text-cyber" aria-hidden="true" />
          kite 命令行 / MCP
        </div>
        <span className="truncate font-mono text-[11px] text-ink-faint">Claude Code · Codex · OpenCode</span>
      </div>

      <div className="min-h-[13rem] space-y-1 bg-space/60 p-4 font-mono text-[12px] leading-relaxed">
        {KITE_DEMO.slice(0, shown).map((l, i) => (
          <div key={i} className={`animate-fade-up break-all whitespace-pre-wrap ${LINE_COLOR[l.kind]}`}>
            {l.kind === "prompt" && <span className="mr-2 select-none text-cyber">❯</span>}
            {l.text}
          </div>
        ))}
        {shown >= KITE_DEMO.length && (
          <div>
            <span className="mr-2 select-none text-cyber">❯</span>
            <span className="caret" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 border-t border-line p-5">
        <div>
          <p className="mb-2 text-xs text-ink-faint">提供 4 个 MCP 工具，规则与命令行完全一致</p>
          <div className="flex flex-wrap gap-1.5">
            {MCP_TOOLS.map((t) => (
              <code key={t} className="rounded-md border border-cyber/25 bg-cyber/5 px-2 py-0.5 font-mono text-[11.5px] text-cyber">
                {t}
              </code>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div role="tablist" aria-label="选择编码 Agent" className="inline-flex rounded-lg border border-line bg-space/70 p-0.5">
              {MCP_CLIENTS.map((c) => {
                const selected = c.id === client;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    id={`mcp-tab-${c.id}`}
                    aria-selected={selected}
                    aria-controls="mcp-panel"
                    onClick={() => setClient(c.id)}
                    {...tabProps(c.id)}
                    className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                      selected ? "bg-cyber/15 text-cyber" : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[11px] text-ink-faint">{current.where}</span>
          </div>
          <div id="mcp-panel" role="tabpanel" aria-labelledby={`mcp-tab-${current.id}`}>
            <CopySnippet key={current.id} text={current.snippet} label={current.label} />
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-faint">
            「设置 → 外部工具」会按 kite 的实际路径生成这段配置；Windows 下换成安装目录里的 kite.exe。
          </p>
        </div>
      </div>
    </div>
  );
}

const PRINCIPLE_ICONS: readonly LucideIcon[] = [KeyRound, ShieldAlert, Eye, Lock];

export function AgentSection() {
  return (
    <section id="agent" className="radial-glow relative px-4 py-12 sm:px-6 md:py-16">
      <SectionHeading
        eyebrow="AI Agent"
        title="让 AI 动手，但每一步都由你把关"
        description="给一个目标，AI 在终端里一步步查下去；也可以让 Claude Code、Codex、OpenCode 通过 kite 直接用你已连上的会话。只读命令自动跑，写操作必须你批准。"
      />
      {/* min-w-0:Grid 子项默认按内容最小宽度撑开，代码片段会把整列撑出视口 */}
      <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <Reveal>
          <TaskModeCard />
        </Reveal>
        <Reveal delay={120}>
          <BridgeCard />
        </Reveal>
      </div>
      <ul className="mx-auto mt-4 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BRIDGE_PRINCIPLES.map((p, i) => {
          const Icon = PRINCIPLE_ICONS[i] ?? MonitorSmartphone;
          return (
            <Reveal key={p.title} as="li" delay={i * 80}>
              <div onMouseMove={trackGlow} className="glow-card h-full p-5">
                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-ink">
                  <Icon size={16} className="text-cyber" aria-hidden="true" />
                  {p.title}
                </div>
                <p className="text-[13px] leading-relaxed text-ink-muted">{p.text}</p>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
