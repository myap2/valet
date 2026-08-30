"use client";

import { useEffect, useRef, useState } from "react";

export function useUnsavedGuard(dirty: boolean, leave: (href: string) => void) {
  const pendingHref = useRef<string | undefined>(undefined);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => { if (dirty) { event.preventDefault(); event.returnValue = ""; } };
    const intercept = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!dirty || !anchor || anchor.target || event.defaultPrevented || !anchor.href.startsWith(window.location.origin)) return;
      event.preventDefault(); pendingHref.current = anchor.href; setOpen(true);
    };
    window.addEventListener("beforeunload", beforeUnload); document.addEventListener("click", intercept, true);
    return () => { window.removeEventListener("beforeunload", beforeUnload); document.removeEventListener("click", intercept, true); };
  }, [dirty]);
  return { guardOpen: open, stay: () => setOpen(false), discard: () => { const href = pendingHref.current; setOpen(false); if (href) leave(new URL(href).pathname); } };
}
