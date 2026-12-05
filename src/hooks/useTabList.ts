import { useRef, type KeyboardEvent } from "react";

export interface TabProps {
  ref: (el: HTMLButtonElement | null) => void;
  tabIndex: 0 | -1;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}

/**
 * ARIA 标签页的键盘交互:只有选中的标签在 Tab 顺序里(其余 tabIndex=-1),
 * ←/→ 循环切换、Home/End 跳到首尾,切换后焦点跟着走。
 *
 * 用了 role="tablist" / "tab",屏幕阅读器就会按标签页的约定提示用户「用方向键切换」,
 * 不实现这套交互等于给了一个错误的提示。
 */
export function useTabList<T extends string>(
  ids: readonly T[],
  active: T,
  onChange: (id: T) => void,
): (id: T) => TabProps {
  const refs = useRef(new Map<T, HTMLButtonElement>());

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = ids.indexOf(active);
    let next: T | undefined;
    switch (e.key) {
      case "ArrowRight":
        next = ids[(i + 1) % ids.length];
        break;
      case "ArrowLeft":
        next = ids[(i - 1 + ids.length) % ids.length];
        break;
      case "Home":
        next = ids[0];
        break;
      case "End":
        next = ids[ids.length - 1];
        break;
      default:
        return;
    }
    if (next === undefined) return;
    e.preventDefault();
    onChange(next);
    refs.current.get(next)?.focus();
  };

  return (id: T) => ({
    ref: (el) => {
      if (el) refs.current.set(id, el);
      else refs.current.delete(id);
    },
    tabIndex: id === active ? 0 : -1,
    onKeyDown,
  });
}
