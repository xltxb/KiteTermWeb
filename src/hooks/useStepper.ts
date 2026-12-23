import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./useScrollReveal";

/**
 * 每隔 `interval` 毫秒把计数加一，直到 `total`。`active` 为 false 时不走；
 * 减少动态效果时直接返回 `total`。
 */
export function useStepper(total: number, active: boolean, interval: number): number {
  const reduced = usePrefersReducedMotion();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active || reduced || count >= total) return;
    const t = window.setTimeout(() => setCount((c) => c + 1), interval);
    return () => window.clearTimeout(t);
  }, [active, reduced, count, total, interval]);
  if (!active) return 0;
  return reduced ? total : count;
}
