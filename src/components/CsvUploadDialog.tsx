import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Upload, FileText, AlertCircle } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  table: "candidates" | "campaigns";
  onSuccess: () => void;
}

const CANDIDATE_FIELDS = ["name", "email", "phone", "role", "status", "score", "notes"];
const CAMPAIGN_FIELDS = ["name", "description", "status", "target_role", "total_candidates", "completed_calls"];

const CsvUploadDialog = ({ open, onOpenChange, table, onSuccess }: Props) => {
  const [preview, setPreview] = useState<Record<string, string>[]>([]);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const fields = table === "candidates" ? CANDIDATE_FIELDS : CAMPAIGN_FIELDS;

  const parseCsv = (text: string) => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/\s+/g, "_"));
    return lines.slice(1).map(line => {
      const values = line.split(",").map(v => v.trim());
      const row: Record<string, string> = {};
      headers.forEach((h, i) => {
        if (fields.includes(h)) row[h] = values[i] || "";
      });
      return row;
    }).filter(r => Object.keys(r).length > 0);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const rows = parseCsv(ev.target?.result as string);
      setPreview(rows);
    };
    reader.readAsText(file);
  };

  const handleUpload = async () => {
    if (preview.length === 0) return;
    setLoading(true);
    const cleaned = preview.map(row => {
      const r: any = { ...row };
      if (r.score) r.score = Number(r.score) || null;
      if (r.total_candidates) r.total_candidates = Number(r.total_candidates) || 0;
      if (r.completed_calls) r.completed_calls = Number(r.completed_calls) || 0;
      if (!r.name) return null;
      return r;
    }).filter(Boolean);

    const { error } = await supabase.from(table).insert(cleaned as any);
    setLoading(false);
    if (error) {
      toast.error(`Upload failed: ${error.message}`);
    } else {
      toast.success(`${cleaned.length} records uploaded`);
      setPreview([]);
      setFileName("");
      onOpenChange(false);
      onSuccess();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">Upload CSV — {table}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/50 p-3 rounded-lg">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>CSV must have headers: {fields.join(", ")}. "name" is required.</span>
          </div>

          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
          >
            {fileName ? (
              <div className="flex items-center justify-center gap-2 text-foreground">
                <FileText className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">{fileName}</span>
                <span className="text-xs text-muted-foreground">({preview.length} rows)</span>
              </div>
            ) : (
              <div>
                <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Click to select a CSV file</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />

          {preview.length > 0 && (
            <div className="max-h-40 overflow-auto rounded-lg border border-border text-xs">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    {Object.keys(preview[0]).map(k => (
                      <th key={k} className="p-2 text-left text-muted-foreground">{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.slice(0, 5).map((row, i) => (
                    <tr key={i} className="border-b border-border/50">
                      {Object.values(row).map((v, j) => (
                        <td key={j} className="p-2 text-foreground">{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {preview.length > 5 && <p className="p-2 text-muted-foreground text-center">...and {preview.length - 5} more rows</p>}
            </div>
          )}

          <Button onClick={handleUpload} disabled={loading || preview.length === 0} className="w-full">
            {loading ? "Uploading..." : `Upload ${preview.length} records`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CsvUploadDialog;
