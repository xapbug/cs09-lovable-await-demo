import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Upload, Trash2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import CsvUploadDialog from "@/components/CsvUploadDialog";
import { toast } from "sonner";

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [uploadOpen, setUploadOpen] = useState(false);

  const fetchCampaigns = async () => {
    const { data } = await supabase.from("campaigns").select("*").order("created_at", { ascending: false });
    if (data) setCampaigns(data);
  };

  useEffect(() => { fetchCampaigns(); }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete campaign "${name}"?`)) return;
    const { error } = await supabase.from("campaigns").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else { toast.success("Campaign deleted"); await fetchCampaigns(); }
  };

  const statusColors: Record<string, string> = {
    active: "bg-success/15 text-success",
    draft: "bg-muted text-muted-foreground",
    completed: "bg-primary/15 text-primary",
    paused: "bg-warning/15 text-warning",
  };

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      <div className="flex-1 ml-64">
        <DashboardHeader />
        <main className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">Campaigns</h2>
              <p className="text-sm text-muted-foreground">{campaigns.length} campaigns</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setUploadOpen(true)} className="gap-2">
                <Upload className="w-4 h-4" /> Upload CSV
              </Button>
              <Button className="gap-2"><Plus className="w-4 h-4" /> New Campaign</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {campaigns.map(c => {
              const progress = c.total_candidates > 0 ? Math.round((c.completed_calls / c.total_candidates) * 100) : 0;
              return (
                <div key={c.id} className="glass-card rounded-xl p-5 space-y-3 relative group">
                  <Button
                    variant="ghost" size="icon"
                    onClick={() => handleDelete(c.id, c.name)}
                    className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10 w-8 h-8"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <div className="flex items-start justify-between pr-8">
                    <div>
                      <h3 className="font-display font-semibold text-foreground">{c.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{c.target_role || "No target role"}</p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-md ${statusColors[c.status] || statusColors.draft}`}>{c.status}</span>
                  </div>
                  {c.description && <p className="text-sm text-muted-foreground">{c.description}</p>}
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>{c.completed_calls}/{c.total_candidates} calls</span>
                      <span>{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-1.5" />
                  </div>
                </div>
              );
            })}
            {campaigns.length === 0 && (
              <div className="col-span-full glass-card rounded-xl p-12 text-center text-muted-foreground">
                No campaigns yet. Create your first campaign to get started.
              </div>
            )}
          </div>
        </main>
      </div>
      <CsvUploadDialog open={uploadOpen} onOpenChange={setUploadOpen} table="campaigns" onSuccess={fetchCampaigns} />
    </div>
  );
};

export default Campaigns;
