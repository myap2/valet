"use client";

import { useEffect, useRef, useState } from "react";

export function useUnsavedGuard(dirty: boolean, leave: (href: string) => void) {
  const pendingHref = useRef<string | undefined>(undefined);
  const dirtyRef = useRef(dirty);
  const [open, setOpen] = useState(false);
  useEffect(() => { dirtyRef.current = dirty; }, [dirty]);
  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => { if (dirtyRef.current) { event.preventDefault(); event.returnValue = ""; } };
    const intercept = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dirtyRef.current) return;
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target || anchor.hasAttribute("download") || event.defaultPrevented) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || (url.pathname === window.location.pathname && url.search === window.location.search && url.hash)) return;
      event.preventDefault(); pendingHref.current = `${url.pathname}${url.search}${url.hash}`; setOpen(true);
    };
    window.addEventListener("beforeunload", beforeUnload); document.addEventListener("click", intercept, true);
    return () => { window.removeEventListener("beforeunload", beforeUnload); document.removeEventListener("click", intercept, true); };
  }, []);
  const disarm = () => { dirtyRef.current = false; pendingHref.current = undefined; setOpen(false); };
  return { guardOpen: open, stay: () => setOpen(false), disarm, discard: () => { const href = pendingHref.current; disarm(); if (href) leave(href); } };
}
