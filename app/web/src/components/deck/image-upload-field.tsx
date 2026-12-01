"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { uploadImage } from "@/lib/upload";

type ImageUploadFieldProps = {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  onClear: () => void;
};

export function ImageUploadField({
  label,
  value,
  onChange,
  onClear,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const { url } = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload impossible");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="memora-field">
      <span className="memora-label">{label}</span>

      {value ? (
        <div className="memora-image-upload-preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" />
          <button
            type="button"
            className="memora-btn memora-btn-secondary"
            onClick={onClear}
          >
            <Trash2 size={14} strokeWidth={1.75} aria-hidden />
            Retirer
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="memora-btn memora-btn-secondary memora-btn-block"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <LoaderCircle size={16} strokeWidth={1.75} className="memora-spin" aria-hidden />
          ) : (
            <ImagePlus size={16} strokeWidth={1.75} aria-hidden />
          )}
          {uploading ? "Upload…" : "Ajouter une image"}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => void onPick(event.target.files?.[0])}
      />

      {error ? <p className="memora-field-error">{error}</p> : null}
    </div>
  );
}
