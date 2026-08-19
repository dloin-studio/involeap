import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILES = 20;

export function MultiImageUpload({
  value,
  onChange,
  hint,
}: {
  value: { path: string; name: string }[];
  onChange: (files: { path: string; name: string }[]) => void;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFiles(files: File[]) {
    if (value.length + files.length > MAX_FILES) {
      toast.error(`You can upload up to ${MAX_FILES} photos.`);
      return;
    }
    setUploading(true);
    const uploaded: { path: string; name: string }[] = [];
    for (const file of files) {
      if (!ACCEPTED.includes(file.type)) {
        toast.error(`${file.name}: please use JPG, PNG, WEBP or GIF.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        toast.error(`${file.name}: the maximum size is 5 MB.`);
        continue;
      }
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from("submission-images")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (error) {
        toast.error(`${file.name}: upload failed.`);
        continue;
      }
      uploaded.push({ path, name: file.name });
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
    if (uploaded.length > 0) {
      onChange([...value, ...uploaded]);
      toast.success(uploaded.length === 1 ? "Photo uploaded." : `${uploaded.length} photos uploaded.`);
    }
  }

  return (
    <div className="rounded-lg border border-dashed border-border bg-secondary/40 p-4">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED.join(",")}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length > 0) void handleFiles(files);
        }}
      />
      {value.length > 0 ? (
        <ul className="mb-3 grid gap-2">
          {value.map((file) => (
            <li key={file.path} className="flex items-center gap-3 text-sm">
              <span className="min-w-0 flex-1 truncate font-semibold text-foreground">
                {file.name}
              </span>
              <button
                type="button"
                onClick={() => onChange(value.filter((f) => f.path !== file.path))}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-destructive hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline disabled:opacity-60"
      >
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
        {uploading ? "Uploading…" : "Choose image files"}
      </button>
      <p className="mt-2 text-xs text-muted-foreground">
        {hint ?? "JPG, PNG, WEBP or GIF up to 5 MB each."}
      </p>
    </div>
  );
}