"use client"

import * as React from "react"
import Image from "next/image"
import {
  AlertTriangle,
  Image as ImageIcon,
  Link as LinkIcon,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"

const DEFAULT_MAX_BYTES = 2 * 1024 * 1024 // 2 MB
const ACCEPTED = "image/png,image/jpeg,image/webp,image/gif,image/avif"

export function ImageDropZone({
  value,
  onChange,
  maxBytes = DEFAULT_MAX_BYTES,
  label = "Image",
  helpText,
}: {
  value: string
  onChange: (next: string) => void
  maxBytes?: number
  label?: string
  helpText?: string
}) {
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const [dragOver, setDragOver] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [warning, setWarning] = React.useState<string | null>(null)
  const [pasteMode, setPasteMode] = React.useState(false)
  const [pasteValue, setPasteValue] = React.useState("")

  const hasImage = Boolean(value)
  const isDataUrl = value.startsWith("data:")
  const sizeKb = isDataUrl ? estimateDataUrlBytes(value) / 1024 : null

  const handleFile = React.useCallback(
    async (file: File | null | undefined) => {
      if (!file) return
      setWarning(null)
      if (!file.type.startsWith("image/")) {
        setWarning(`"${file.name}" isn't an image file.`)
        return
      }
      if (file.size > maxBytes) {
        setWarning(
          `${formatKb(file.size)} is larger than the ${formatKb(maxBytes)} limit. Resize before upload.`
        )
        return
      }
      try {
        setBusy(true)
        const dataUrl = await readFileAsDataUrl(file)
        onChange(dataUrl)
      } catch {
        setWarning("Couldn't read that file. Try a different one.")
      } finally {
        setBusy(false)
      }
    },
    [maxBytes, onChange]
  )

  const onDrop = React.useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files?.[0]
      void handleFile(file)
    },
    [handleFile]
  )

  const onPaste = React.useCallback(
    (e: React.ClipboardEvent<HTMLDivElement>) => {
      const file = Array.from(e.clipboardData.files).find((f) =>
        f.type.startsWith("image/")
      )
      if (file) {
        e.preventDefault()
        void handleFile(file)
      }
    },
    [handleFile]
  )

  const clear = () => {
    setWarning(null)
    onChange("")
    if (inputRef.current) inputRef.current.value = ""
  }

  const applyPasteUrl = () => {
    const trimmed = pasteValue.trim()
    if (!trimmed) return
    onChange(trimmed)
    setPasteValue("")
    setPasteMode(false)
    setWarning(null)
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-foreground text-sm font-medium">{label}</span>
        <button
          type="button"
          onClick={() => {
            setPasteMode((v) => !v)
            setPasteValue(value && !isDataUrl ? value : "")
          }}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-[11px] underline-offset-2 hover:underline"
        >
          <LinkIcon className="size-3" />
          {pasteMode ? "Use upload" : "Paste URL"}
        </button>
      </div>

      {pasteMode ? (
        <div className="flex gap-1.5">
          <Input
            type="url"
            value={pasteValue}
            onChange={(e) => setPasteValue(e.target.value)}
            placeholder="https://example.com/meal.jpg or /diet-box/1.webp"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                applyPasteUrl()
              }
            }}
          />
          <Button type="button" size="sm" onClick={applyPasteUrl}>
            Save
          </Button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-label="Drop or click to upload image"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onPaste={onPaste}
          className={cn(
            "border-border/70 bg-muted/30 relative flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-dashed p-3 text-center transition-colors",
            "hover:border-foreground/40 hover:bg-muted/50",
            dragOver && "border-foreground/60 bg-muted",
            hasImage && "min-h-44 p-2"
          )}
        >
          {hasImage ? (
            <>
              <div className="bg-muted relative aspect-[16/10] w-full overflow-hidden rounded-lg">
                <Image
                  src={value}
                  alt="Meal preview"
                  fill
                  unoptimized={isDataUrl}
                  sizes="(min-width: 768px) 480px, 100vw"
                  className="object-cover"
                  onError={() => setWarning("Preview failed to load.")}
                />
                {busy ? (
                  <div className="bg-background/60 absolute inset-0 flex items-center justify-center">
                    <Loader2 className="text-foreground size-5 animate-spin" />
                  </div>
                ) : null}
              </div>
              <div className="text-muted-foreground flex w-full items-center justify-between gap-2 px-1 text-[11px]">
                <span className="inline-flex min-w-0 items-center gap-1 truncate">
                  {isDataUrl ? (
                    <>
                      <Upload className="size-3 shrink-0" />
                      uploaded · {sizeKb !== null ? formatKbShort(sizeKb) : ""}
                    </>
                  ) : (
                    <>
                      <LinkIcon className="size-3 shrink-0" />
                      <span className="truncate">{value}</span>
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    clear()
                  }}
                  className="text-muted-foreground hover:text-destructive inline-flex items-center gap-1 underline-offset-2 hover:underline"
                >
                  <Trash2 className="size-3" />
                  Remove
                </button>
              </div>
            </>
          ) : busy ? (
            <>
              <Loader2 className="text-muted-foreground size-5 animate-spin" />
              <p className="text-muted-foreground text-xs">Reading image…</p>
            </>
          ) : (
            <>
              <span className="bg-background border-border/70 inline-flex size-9 items-center justify-center rounded-full border">
                <ImageIcon className="text-muted-foreground size-4" />
              </span>
              <p className="text-foreground text-sm font-medium">
                Drop an image, click to browse, or paste
              </p>
              <p className="text-muted-foreground text-[11px]">
                PNG, JPG, WebP, GIF up to {formatKb(maxBytes)}
              </p>
            </>
          )}

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED}
            onChange={(e) => {
              void handleFile(e.target.files?.[0] ?? null)
            }}
            className="sr-only"
            tabIndex={-1}
          />
        </div>
      )}

      {warning ? (
        <p className="inline-flex items-start gap-1.5 text-[11px] text-red-700 dark:text-red-300">
          <AlertTriangle className="mt-0.5 size-3 shrink-0" />
          {warning}
        </p>
      ) : helpText ? (
        <p className="text-muted-foreground text-[11px]">{helpText}</p>
      ) : null}
    </div>
  )
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result)
      else reject(new Error("Unexpected reader result"))
    }
    reader.onerror = () => reject(reader.error ?? new Error("read error"))
    reader.readAsDataURL(file)
  })
}

/**
 * Rough byte size of a data URL payload (base64 length × 3/4, minus padding).
 * Good enough for the "~480 KB" hint shown under the preview.
 */
function estimateDataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(",")
  if (comma < 0) return 0
  const b64 = dataUrl.slice(comma + 1)
  const padding = (b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0)
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding)
}

function formatKb(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${Math.round(bytes / 1024)} KB`
}

function formatKbShort(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`
  return `${Math.round(kb)} KB`
}
