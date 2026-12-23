import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserPlus, Search, Upload, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import AddCandidateDialog from "@/components/AddCandidateDialog";
import CsvUploadDialog from "@/components/CsvUploadDialog";
import { toast } from "sonner";

const Candidates = () => {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  const fetchCandidates = async () => {
    const { data } = await supabase.from("candidates").select("*").order("created_at", { ascending: false });
    if (data) setCandidates(data);
  };

  useEffect(() => {
    fetchCandidates();
    const channel = supabase
      .channel("candidates-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "candidates" }, () => fetchCandidates())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete candidate "${name}"?`)) return;
    const { error } = await supabase.from("candidates").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else { toast.success("Candidate deleted"); await fetchCandidates(); }
  };

  const filtered = candidates.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.role && c.role.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      <div className="flex-1 ml-64">
        <DashboardHeader />
        <main className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">Candidates</h2>
              <p className="text-sm text-muted-foreground">{candidates.length} total candidates</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setUploadOpen(true)} className="gap-2">
                <Upload className="w-4 h-4" /> Upload CSV
              </Button>
              <Button onClick={() => setDialogOpen(true)} className="gap-2">
                <UserPlus className="w-4 h-4" /> Add Candidate
              </Button>
            </div>
          </div>

          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search candidates..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>

          <div className="glass-card rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Name</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Role</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Score</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Added</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-muted text-xs">{c.name.split(" ").map((n: string) => n[0]).join("")}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-foreground">{c.name}</p>
                          {c.email && <p className="text-xs text-muted-foreground">{c.email}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">{c.role || "—"}</td>
                    <td className="p-4">
                      {c.score ? (
                        <span className={`text-xs font-bold px-2 py-1 rounded-md ${c.score >= 90 ? "bg-success/15 text-success" : c.score >= 80 ? "bg-primary/15 text-primary" : "bg-warning/15 text-warning"}`}>
                          {c.score}%
                        </span>
                      ) : "—"}
                    </td>
                    <td className="p-4">
                      <Badge variant={c.status === "screened" ? "default" : "secondary"}>{c.status}</Badge>
                    </td>
                    <td className="p-4 text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id, c.name)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No candidates found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
      <AddCandidateDialog open={dialogOpen} onOpenChange={setDialogOpen} onSuccess={fetchCandidates} />
      <CsvUploadDialog open={uploadOpen} onOpenChange={setUploadOpen} table="candidates" onSuccess={fetchCandidates} />
    </div>
  );
};

export default Candidates;
