// Shared UI primitives used across all feature components
import { useDropzone } from "react-dropzone";
import { useCallback } from "react";
import { downloadBlob } from "../api";

export function Card({ title, children }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      {title && (
        <h2 className="text-lg font-semibold text-gray-800 mb-4">{title}</h2>
      )}
      {children}
    </div>
  );
}

export function Alert({ type, children }) {
  const styles = {
    success: "bg-green-50 text-green-700 border border-green-200",
    error: "bg-red-50 text-red-700 border border-red-200",
    info: "bg-blue-50 text-blue-700 border border-blue-200",
  };
  return (
    <div className={`mt-4 p-3 rounded-lg text-sm ${styles[type] || styles.info}`}>
      {children}
    </div>
  );
}

/**
 * Drag-and-drop file zone powered by react-dropzone.
 * Props:
 *   accept   — object  e.g. { "application/pdf": [".pdf"] }
 *   multiple — bool
 *   files    — File[] currently selected
 *   onChange — (File | File[]) => void
 *   label    — hint string
 */
export function FileDropzone({ accept, multiple, files, onChange, label }) {
  const list = Array.isArray(files) ? files : files ? [files] : [];

  const onDrop = useCallback(
    (accepted) => {
      if (!accepted.length) return;
      onChange(multiple ? accepted : accepted[0]);
    },
    [multiple, onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple,
  });

  return (
    <div
      {...getRootProps()}
      className={`cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-all ${
        isDragActive
          ? "border-blue-500 bg-blue-50"
          : "border-gray-300 hover:border-blue-400 hover:bg-blue-50/30"
      }`}
    >
      <input {...getInputProps()} />
      <svg
        className="mx-auto mb-3 text-gray-400"
        width="32"
        height="32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
        />
      </svg>
      {isDragActive ? (
        <p className="text-blue-600 text-sm font-medium">Drop files here…</p>
      ) : list.length > 0 ? (
        <div>
          <p className="text-blue-600 font-medium text-sm">
            {multiple ? `${list.length} file(s) selected` : list[0].name}
          </p>
          {multiple && (
            <ul className="mt-1 text-xs text-gray-500 max-w-xs mx-auto text-left">
              {list.slice(0, 5).map((f, i) => (
                <li key={i}>📄 {f.name}</li>
              ))}
              {list.length > 5 && (
                <li className="text-gray-400">…and {list.length - 5} more</li>
              )}
            </ul>
          )}
        </div>
      ) : (
        <div>
          <p className="text-sm text-gray-500">
            {label || "Drag & drop or click to upload"}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {accept ? Object.values(accept).flat().join(", ") : ""}
          </p>
        </div>
      )}
    </div>
  );
}

export function Button({ onClick, disabled, loading, children, variant = "primary" }) {
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white",
    secondary: "bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`mt-4 px-6 py-2.5 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]}`}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          Processing…
        </span>
      ) : (
        children
      )}
    </button>
  );
}

export function ModeToggle({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {options.map(([v, label]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
            value === v
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/**
 * Green result bar shown after processing succeeds.
 * Displays a label + optional stats line + a Download button.
 * blob may be a Blob, or plain string (e.g. OCR text).
 */
export function ResultBar({ blob, filename, label, extra, mimeType = "application/pdf" }) {
  if (!blob) return null;
  const handleDownload = () => {
    const b = blob instanceof Blob ? blob : new Blob([blob], { type: mimeType });
    downloadBlob(b, filename);
  };
  return (
    <div className="mt-4 flex items-center justify-between gap-3 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-green-700 truncate">{label || "Ready!"}</p>
        {extra && <p className="text-xs text-green-600 mt-0.5">{extra}</p>}
      </div>
      <button
        onClick={handleDownload}
        className="shrink-0 flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
      >
        ⬇ Download
      </button>
    </div>
  );
}
