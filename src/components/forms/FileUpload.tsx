"use client";

import { useRef, useState } from "react";

import { MAX_QUOTE_ATTACHMENT_BYTES, MAX_QUOTE_ATTACHMENTS, acceptedQuoteAttachmentTypes } from "../../features/quotes/schema";

type FileUploadProps = { value: File[]; onChange(files: File[]): void; disabled?: boolean };
const acceptedExtensions = ".jpg,.jpeg,.png,.webp,.pdf";

function validFile(file: File) {
  if (!acceptedQuoteAttachmentTypes.includes(file.type as (typeof acceptedQuoteAttachmentTypes)[number])) return "Use JPG, PNG, WebP, or PDF files.";
  if (file.size > MAX_QUOTE_ATTACHMENT_BYTES) return "Each file must be 10 MiB or smaller.";
  if (!file.size) return "Empty files cannot be added.";
  return undefined;
}

export function FileUpload({ value, onChange, disabled = false }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const addFiles = (list: FileList | null) => {
    const next = Array.from(list ?? []);
    if (value.length + next.length > MAX_QUOTE_ATTACHMENTS) { setError("You can attach up to 3 files."); return; }
    const invalid = next.map(validFile).find(Boolean);
    const valid = next.filter((file) => !validFile(file));
    if (invalid) setError(invalid); else setError(undefined);
    if (valid.length) onChange([...value, ...valid]);
  };
  return <div className="file-upload">
    <label htmlFor="quote-attachments">Parking photos or map</label>
    <p className="form-field__help">Optional. Up to 3 JPG, PNG, WebP, or PDF files; 10 MiB each.</p>
    <input ref={inputRef} id="quote-attachments" type="file" accept={acceptedExtensions} multiple disabled={disabled} onChange={(event) => addFiles(event.currentTarget.files)} />
    {error ? <p role="alert" className="form-field__error">{error}</p> : null}
    {value.length ? <ul className="file-upload__list">{value.map((file, index) => <li key={`${file.name}-${index}`}><span>{file.name} <small>{Math.ceil(file.size / 1024)} KB</small></span><button type="button" onClick={() => onChange(value.filter((_, candidate) => candidate !== index))} disabled={disabled}>Remove {file.name}</button></li>)}</ul> : null}
  </div>;
}
