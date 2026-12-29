import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { AdminAuthError, uploadAdminImage } from './adminClient';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  token: string;
  apiUrlOverride?: string;
  placeholder?: string;
  onAuthError?: () => void;
}

const INPUT_CLASS =
  'w-full rounded-xl border-2 border-[#2E3444] bg-[#0B0E14] px-3.5 py-2 font-mono-data text-xs sm:text-sm text-ink placeholder:text-ink-soft focus:border-neo-yellow focus:outline-none';

export function ImageUploadField({
  label,
  value,
  onChange,
  token,
  apiUrlOverride,
  placeholder = 'https://... or upload from computer',
  onAuthError,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const res = await uploadAdminImage(token, file, apiUrlOverride);
      onChange(res.url);
    } catch (err) {
      if (err instanceof AdminAuthError) {
        onAuthError?.();
      }
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-data text-xs text-ink-soft">{label}</span>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => void handleFileChange(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-neo-cyan bg-neo-cyan/15 px-3 py-1 font-mono-data text-[11px] font-bold text-neo-cyan hover:bg-neo-cyan/25 disabled:opacity-50 cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {uploading ? 'Uploading…' : 'Upload Image'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label={`Clear ${label}`}
              className="inline-flex items-center gap-1 rounded-full border border-[#2E3444] bg-[#0B0E14] px-2.5 py-1 font-mono-data text-[11px] text-ink-soft hover:border-neo-pink hover:text-neo-pink cursor-pointer"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>
      </div>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className={INPUT_CLASS}
      />

      {error && (
        <p className="font-mono-data text-[11px] text-neo-pink" role="alert">
          {error}
        </p>
      )}

      {value.trim() && !value.startsWith('preset:') && (
        <div className="overflow-hidden rounded-xl border-2 border-[#2E3444] bg-[#0B0E14] p-2">
          <img
            src={value}
            alt={`${label} preview`}
            className="max-h-40 w-full rounded-lg object-cover"
          />
        </div>
      )}
    </div>
  );
}
