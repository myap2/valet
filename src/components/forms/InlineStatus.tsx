import type { ReactNode } from "react";

export function InlineStatus({ tone = "progress", children }: { tone?: "progress" | "error"; children: ReactNode }) {
  return <p className={`inline-status inline-status--${tone}`} role={tone === "error" ? "alert" : "status"}>{children}</p>;
}
