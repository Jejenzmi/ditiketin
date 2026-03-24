import { useState, useRef } from "react";
import { Loader2, Upload, X, FileText } from "lucide-react";

interface DocumentUploadProps {
  label: string;
  value: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
}

const DocumentUpload = ({ label, value, onChange, accept = "image/*,.pdf" }: DocumentUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran file maksimal 5MB");
      return;
    }
    onChange(file);
  };

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <input ref={inputRef} type="file" accept={accept} onChange={handleChange} className="hidden" />

      {value ? (
        <div className="flex items-center gap-2 bg-muted/50 border border-border rounded-xl px-3 py-2.5">
          <FileText className="w-4 h-4 text-accent shrink-0" />
          <span className="text-xs text-foreground truncate flex-1">{value.name}</span>
          <button type="button" onClick={() => onChange(null)} className="text-muted-foreground hover:text-destructive transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 bg-muted/50 border border-dashed border-border rounded-xl px-3 py-3 text-sm text-muted-foreground hover:border-primary hover:text-primary transition-all"
        >
          <Upload className="w-4 h-4" />
          Upload {label}
        </button>
      )}
      <p className="text-[10px] text-muted-foreground">Format: JPG, PNG, atau PDF. Maks 5MB</p>
    </div>
  );
};

export default DocumentUpload;
