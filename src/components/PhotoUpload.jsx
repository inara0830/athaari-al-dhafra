import { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Camera, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Photo picker that uploads straight to public storage, because these photos are
 * shown on the shared community map and feed.
 */
export default function PhotoUpload({ label, hint, value, onChange, disabled }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      onChange(file_url);
    } catch {
      setError("Upload failed. Please try another photo.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-[12px] font-semibold text-ink">{label}</span>
        {hint && <span className="text-[10.5px] text-muted-foreground">{hint}</span>}
      </div>
      <button
        type="button"
        disabled={disabled || busy}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed transition-colors",
          value ? "border-transparent bg-sand" : "border-border bg-card hover:border-turquoise/40",
          (disabled || busy) && "opacity-70",
        )}
      >
        {value ? (
          <>
            <Image src={value} alt={label} fittingType="fill" className="h-full w-full" />
            <span className="absolute bottom-2 right-2 rounded-full bg-ink/70 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur">
              Replace
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-2 px-4 text-center">
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin text-turquoise" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-turquoise/8 text-turquoise">
                <Camera className="h-4 w-4" />
              </span>
            )}
            <span className="text-[11.5px] font-medium text-muted-foreground">
              {busy ? "Uploading…" : "Tap to add photo"}
            </span>
          </span>
        )}
      </button>
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] text-muted-foreground hover:text-destructive"
        >
          <X className="h-3 w-3" /> Remove
        </button>
      )}
      {error && <p className="mt-1 text-[11px] text-destructive">{error}</p>}
      <input ref={inputRef} type="file" accept="image/*" capture="environment" hidden onChange={pick} />
    </div>
  );
}