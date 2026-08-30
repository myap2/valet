"use client";

import { useEffect, useRef } from "react";

type DialogProps = { open: boolean; title: string; children: React.ReactNode; onClose(): void };

export function Dialog({ open, title, children, onClose }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (typeof dialog.showModal === "function" && !dialog.open) dialog.showModal();
      else dialog.setAttribute("open", "");
      dialog.querySelector<HTMLElement>("[data-dialog-initial-focus]")?.focus();
    } else if (dialog.open) {
      if (typeof dialog.close === "function") dialog.close(); else dialog.removeAttribute("open");
      returnFocus.current?.focus();
    }
  }, [open]);
  return <dialog ref={dialogRef} className="dialog" aria-labelledby="dialog-title" aria-modal="true" onCancel={(event) => { event.preventDefault(); onClose(); }} onClose={onClose}><h2 id="dialog-title">{title}</h2>{children}</dialog>;
}
