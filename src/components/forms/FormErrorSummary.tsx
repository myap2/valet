"use client";

import { useEffect, useRef } from "react";

type FormErrorSummaryProps = { errors: Array<{ id: string; message: string }> };

export function FormErrorSummary({ errors }: FormErrorSummaryProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (errors.length) ref.current?.focus();
  }, [errors.length]);
  if (!errors.length) return null;

  return <div ref={ref} className="form-error-summary" role="alert" tabIndex={-1}><strong>Check the highlighted fields</strong><ul>{errors.map((error) => <li key={error.id}><a href={`#${error.id}`}>{error.message}</a></li>)}</ul></div>;
}
