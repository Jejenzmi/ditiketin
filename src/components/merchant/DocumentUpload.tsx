import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Upload, X, FileText } from "lucide-react";

interface DocumentUploadProps {
  userId: string;
  label: string;
  folder: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
}

const DocumentUpload = ({ userId, label, folder, value, onChange, accept = "image/*,.pdf" }: DocumentUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran file maksimal 5MB");
      return;
    }

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${userId}/${folder}/${Date.now()}.${ext}`;

    const { error } = await supabase.storage.from("merchant-documents").upload(path, file, { upsert: true });

    if (error) {
      toast.error("Gagal upload file: " + error.message);
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("merchant-documents").getPublicUrl(path);
    onChange(urlData.publicUrl);
    toast.success(`${label} berhasil diupload`);
    setUploading(false);
  };

  const handleRemove = () => {
    onChange("");
  };

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <input ref={inputRef} type="file" accept={accept} onChange={handleUpload} className="hidden" />

      {value ? (
        <div className="flex items-center gap-2 bg-muted/50 border border-border rounded-xl px-3 py-2.5">
          <FileText className="w-4 h-4 text-accent shrink-0" />
          <span className="text-xs text-foreground truncate flex-1">File uploaded</span>
          <button type="button" onClick={handleRemove} className="text-muted-foreground hover:text-destructive transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full flex items-center justify-center gap-2 bg-muted/50 border border-dashed border-border rounded-xl px-3 py-3 text-sm text-muted-foreground hover:border-primary hover:text-primary transition-all disabled:opacity-50"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? "Mengupload..." : `Upload ${label}`}
        </button>
      )}
      <p className="text-[10px] text-muted-foreground">Format: JPG, PNG, atau PDF. Maks 5MB</p>
    </div>
  );
};

export default DocumentUpload;
