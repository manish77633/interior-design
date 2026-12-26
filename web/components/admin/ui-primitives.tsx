"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Info,
  Link2,
  Loader2,
  Maximize2,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  errorMessage,
  resolveAdminMedia,
  uploadAdminImage,
  uploadAdminVideo,
  type ToastItem,
} from "./types";

export const adminInputClass =
  "w-full min-h-10 rounded-xl border border-[#dfd6c8] bg-white px-3.5 py-2 text-sm text-foreground placeholder:text-[#9c9487] transition-all duration-150 hover:border-[#c8baa5] focus:border-action focus:outline-none focus:ring-2 focus:ring-action/15";

export const adminLabelClass =
  "block text-xs font-bold uppercase tracking-[0.08em] text-[#5c554b] mb-1.5";

export function AdminButton({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}) {
  const variants = {
    primary:
      "bg-action text-white shadow-sm hover:bg-[#8e3505] active:scale-[0.98]",
    secondary:
      "bg-navy text-white shadow-sm hover:bg-[#1e2f3f] active:scale-[0.98]",
    outline:
      "border border-[#dfd6c8] bg-white text-foreground hover:border-[#c4b49c] hover:bg-[#fbf8f3] active:scale-[0.98]",
    ghost:
      "bg-transparent text-[#5c554b] hover:bg-[#f3ece2] hover:text-foreground",
    danger:
      "bg-[#dc2626] text-white shadow-sm hover:bg-[#b91c1c] active:scale-[0.98]",
  };
  const sizes = {
    sm: "min-h-8 px-3 text-xs gap-1.5 rounded-lg",
    md: "min-h-10 px-4 text-sm gap-2 rounded-xl",
    lg: "min-h-11 px-5 text-sm gap-2 rounded-xl",
  };
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function StatusBadge({
  tone = "neutral",
  dot = false,
  children,
}: {
  tone?: "success" | "warning" | "accent" | "info" | "neutral" | "danger";
  dot?: boolean;
  children: ReactNode;
}) {
  const tones = {
    success: "bg-[#edf9f1] text-[#1e7a41] border-[#bce8cb]",
    warning: "bg-[#fef9e7] text-[#9a6700] border-[#f4df9d]",
    accent: "bg-[#fff4ec] text-[#a63f07] border-[#f3cdb2]",
    info: "bg-[#eef5ff] text-[#1d4ed8] border-[#c7ddfe]",
    neutral: "bg-[#f4f1ec] text-[#5f5950] border-[#e4ddd3]",
    danger: "bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]",
  };
  const dots = {
    success: "bg-[#3ba55d]",
    warning: "bg-[#d97706]",
    accent: "bg-[#e8691e]",
    info: "bg-[#2563eb]",
    neutral: "bg-[#8a8275]",
    danger: "bg-[#dc2626]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${tones[tone]}`}
    >
      {dot && <span className={`size-1.5 rounded-full ${dots[tone]}`} />}
      {children}
    </span>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <label
      className={`flex items-start justify-between gap-3 rounded-xl border p-3 transition-colors ${
        checked
          ? "border-[#e8cbb4] bg-[#fffaf5]"
          : "border-[#ebe4d9] bg-white hover:bg-[#fcfaf6]"
      } ${disabled ? "opacity-60" : "cursor-pointer"}`}
    >
      <div className="min-w-0">
        <div className="text-sm font-semibold text-foreground">{label}</div>
        {description && (
          <p className="mt-0.5 text-xs text-muted">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
          checked ? "bg-action" : "bg-[#d6cec2]"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 520, damping: 32 }}
          className={`block size-5 rounded-full bg-white shadow-sm ${
            checked ? "ml-auto" : "mr-auto"
          }`}
        />
      </button>
    </label>
  );
}

export function CopyButton({
  value,
  label = "Copy",
  className = "",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* Clipboard unavailable */
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      title={copied ? "Copied!" : label}
      aria-label={copied ? "Copied" : label}
      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
        copied
          ? "bg-[#edf9f1] text-[#1e7a41]"
          : "text-[#6b645a] hover:bg-[#f2ebe0] hover:text-foreground"
      } ${className}`}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const styles = {
            success:
              "border-[#bce8cb] bg-white text-foreground shadow-[0_12px_32px_-8px_rgba(20,32,43,0.18)]",
            error:
              "border-[#fecaca] bg-[#fff5f5] text-[#991b1b] shadow-[0_12px_32px_-8px_rgba(185,28,28,0.18)]",
            info: "border-[#e4dacb] bg-white text-foreground shadow-[0_12px_32px_-8px_rgba(20,32,43,0.18)]",
          };
          const Icon =
            toast.type === "success"
              ? CheckCircle2
              : toast.type === "error"
                ? AlertCircle
                : Info;
          const iconColor =
            toast.type === "success"
              ? "text-success"
              : toast.type === "error"
                ? "text-[#dc2626]"
                : "text-accent";
          return (
            <motion.div
              key={toast.id}
              role={toast.type === "error" ? "alert" : "status"}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${styles[toast.type]}`}
            >
              <Icon size={18} className={`mt-0.5 shrink-0 ${iconColor}`} />
              <p className="min-w-0 flex-1 font-medium leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => onDismiss(toast.id)}
                className="rounded-lg p-1 text-muted hover:bg-black/5 hover:text-foreground"
              >
                <X size={15} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !busy && onCancel()}
            className="fixed inset-0 bg-navy/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#e8dfd3] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#fef2f2] text-[#dc2626]">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3
                  id="confirm-dialog-title"
                  className="font-heading text-lg font-bold text-foreground"
                >
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {description}
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <AdminButton
                variant="outline"
                disabled={busy}
                onClick={onCancel}
              >
                Cancel
              </AdminButton>
              <AdminButton variant="danger" disabled={busy} onClick={onConfirm}>
                {busy && <Loader2 size={15} className="animate-spin" />}
                {confirmLabel}
              </AdminButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function SlideDrawer({
  open,
  title,
  subtitle,
  onClose,
  footer,
  widthClass = "max-w-xl",
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: ReactNode;
  widthClass?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[60] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy/40 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            data-lenis-prevent
            className={`relative z-10 flex h-full w-full ${widthClass} flex-col border-l border-[#e6ddd0] bg-[#fcfaf7] shadow-2xl`}
          >
            <header className="flex items-start justify-between gap-4 border-b border-[#e8dfd3] bg-white px-6 py-4">
              <div className="min-w-0">
                <h2 className="truncate font-heading text-lg font-bold text-foreground">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="grid size-9 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-[#f4eee5] hover:text-foreground"
              >
                <X size={19} />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            {footer && (
              <footer className="border-t border-[#e8dfd3] bg-white px-6 py-4">
                {footer}
              </footer>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ImageLightbox({
  items,
  index,
  onChangeIndex,
  onClose,
}: {
  items: { src: string; alt: string; isVideo?: boolean }[];
  index: number | null;
  onChangeIndex: (next: number) => void;
  onClose: () => void;
}) {
  const open = index !== null && items[index] != null;
  const current = open ? items[index] : null;

  useEffect(() => {
    if (!open || index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && items.length > 1)
        onChangeIndex((index - 1 + items.length) % items.length);
      if (e.key === "ArrowRight" && items.length > 1)
        onChangeIndex((index + 1) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, items.length, onChangeIndex, onClose]);

  return (
    <AnimatePresence>
      {open && current && index !== null && (
        <div
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={current.alt || "Media preview"}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy/90 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col items-center"
          >
            <div className="mb-3 flex w-full items-center justify-between text-white">
              <span className="truncate text-sm font-medium text-white/85">
                {current.alt || `Media ${index + 1}`}{" "}
                {items.length > 1 && (
                  <span className="ml-2 text-xs text-white/60">
                    ({index + 1} / {items.length})
                  </span>
                )}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={current.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Open original <ExternalLink size={13} />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close preview"
                  className="grid size-9 place-items-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl bg-black/50 p-2">
              {current.isVideo ? (
                <video
                  src={current.src}
                  controls
                  autoPlay
                  className="max-h-[76vh] max-w-full rounded-xl"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={current.src}
                  alt={current.alt}
                  className="max-h-[76vh] max-w-full rounded-xl object-contain"
                />
              )}
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous"
                    onClick={() =>
                      onChangeIndex((index - 1 + items.length) % items.length)
                    }
                    className="absolute left-3 grid size-10 place-items-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-transform hover:scale-105 hover:bg-black/80"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next"
                    onClick={() => onChangeIndex((index + 1) % items.length)}
                    className="absolute right-3 grid size-10 place-items-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-transform hover:scale-105 hover:bg-black/80"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function MediaUploader({
  label,
  value,
  onChange,
  kind = "image",
  required = false,
  helperText,
  onPreview,
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  kind?: "image" | "video";
  required?: boolean;
  helperText?: string;
  onPreview?: (src: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const previewUrl = resolveAdminMedia(value);
  const accept =
    kind === "video"
      ? "video/mp4,video/webm,video/quicktime"
      : "image/jpeg,image/png,image/webp";

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const url =
        kind === "video"
          ? await uploadAdminVideo(file)
          : await uploadAdminImage(file);
      onChange(url);
    } catch (err) {
      setUploadError(errorMessage(err));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className={adminLabelClass + " mb-0"}>
          {label}
          {required && <span className="ml-0.5 text-action">*</span>}
        </span>
        <button
          type="button"
          onClick={() => setShowUrlInput((prev) => !prev)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-action hover:underline"
        >
          <Link2 size={12} />
          {showUrlInput ? "Hide URL field" : "Paste URL / path"}
        </button>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`group relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-200 ${
          dragging
            ? "border-accent bg-[#fff5ec] scale-[1.01]"
            : value
              ? "border-[#e4dacb] bg-[#faf7f2]"
              : "border-[#dcd2c3] bg-[#faf7f2]/70 hover:border-accent/60 hover:bg-[#fffaf5]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />

        {previewUrl ? (
          <div className="relative">
            {kind === "video" ? (
              <div className="bg-navy/95">
                <video
                  key={previewUrl}
                  src={previewUrl}
                  controls
                  muted
                  playsInline
                  className="mx-auto max-h-56 w-full object-contain"
                />
              </div>
            ) : (
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#efe8dd]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt={label}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8dfd3] bg-white px-3 py-2">
              <span className="max-w-[200px] truncate text-xs font-medium text-muted">
                {value}
              </span>
              <div className="flex items-center gap-1.5">
                {onPreview && (
                  <button
                    type="button"
                    onClick={() => onPreview(previewUrl)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-foreground hover:bg-[#f3ece2]"
                  >
                    <Maximize2 size={13} /> Preview
                  </button>
                )}
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#f6efe5] px-2.5 py-1 text-xs font-semibold text-action hover:bg-[#efe2d1]"
                >
                  {uploading ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <UploadCloud size={13} />
                  )}
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => onChange("")}
                  aria-label={`Remove ${label}`}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#b91c1c] hover:bg-[#fef2f2]"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center px-4 py-7 text-center"
          >
            <div className="grid size-11 place-items-center rounded-2xl bg-white text-action shadow-sm ring-1 ring-[#e8dfd3] transition-transform duration-200 group-hover:-translate-y-0.5">
              {uploading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : kind === "video" ? (
                <Film size={20} />
              ) : (
                <ImageIcon size={20} />
              )}
            </div>
            <p className="mt-3 text-sm font-semibold text-foreground">
              {uploading
                ? `Uploading ${kind}…`
                : `Drop ${kind} here or click to browse`}
            </p>
            <p className="mt-1 text-xs text-muted">
              {kind === "video"
                ? "MP4, WebM or MOV · up to 40 MB"
                : "JPEG, PNG or WebP · optimized to WebP · up to 5 MB"}
            </p>
          </button>
        )}
      </div>

      {showUrlInput && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            kind === "video"
              ? "/designs/cabinet-projects/cabinet-1.mp4 or https://…"
              : "/designs/wall-panel.webp or https://…"
          }
          className={adminInputClass}
        />
      )}

      {helperText && !uploadError && (
        <p className="text-xs text-muted">{helperText}</p>
      )}
      {uploadError && (
        <p role="alert" className="text-xs font-semibold text-[#b91c1c]">
          {uploadError}
        </p>
      )}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#dcd2c3] bg-white/80 px-6 py-14 text-center">
      <div className="grid size-14 place-items-center rounded-2xl bg-[#fbf4ec] text-action">
        <Icon size={26} />
      </div>
      <h3 className="mt-4 font-heading text-base font-bold text-foreground">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SkeletonGrid({
  count = 6,
  cols = "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
}: {
  count?: number;
  cols?: string;
}) {
  return (
    <div className={`grid gap-4 ${cols}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-[#ebe3d7] bg-white p-4"
        >
          <div className="h-36 w-full animate-pulse rounded-xl bg-[#f1eae0]" />
          <div className="mt-3.5 h-4 w-2/3 animate-pulse rounded bg-[#efe7dc]" />
          <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-[#f5efe6]" />
        </div>
      ))}
    </div>
  );
}
