import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import { Calendar, Plus, Trash2, Clock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

interface ScheduledInterview {
  id: string;
  candidate_id: string | null;
  campaign_id: string | null;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
  notes: string | null;
  created_at: string;
}

interface Candidate {
  id: string;
  name: string;
  role: string | null;
}

interface Campaign {
  id: string;
  name: string;
}

const Scheduling = () => {
  const [interviews, setInterviews] = useState<ScheduledInterview[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ candidate_id: "", campaign_id: "", scheduled_at: "", duration_minutes: "30", notes: "" });

  const fetchAll = async () => {
    const [intRes, candRes, campRes] = await Promise.all([
      supabase.from("scheduled_interviews").select("*").order("scheduled_at", { ascending: true }),
      supabase.from("candidates").select("id, name, role"),
      supabase.from("campaigns").select("id, name"),
    ]);
    if (intRes.data) setInterviews(intRes.data as ScheduledInterview[]);
    if (candRes.data) setCandidates(candRes.data);
    if (campRes.data) setCampaigns(campRes.data);
  };

  useEffect(() => {
    fetchAll();
    const channel = supabase
      .channel("scheduling-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "scheduled_interviews" }, () => fetchAll())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleCreate = async () => {
    if (!form.candidate_id || !form.scheduled_at) {
      toast.error("Please select a candidate and date/time.");
      return;
    }
    const { error } = await supabase.from("scheduled_interviews").insert({
      candidate_id: form.candidate_id,
      campaign_id: form.campaign_id || null,
      scheduled_at: form.scheduled_at,
      duration_minutes: parseInt(form.duration_minutes) || 30,
      notes: form.notes || null,
    } as any);
    if (error) { toast.error(error.message); return; }
    toast.success("Interview scheduled!");
    setOpen(false);
    setForm({ candidate_id: "", campaign_id: "", scheduled_at: "", duration_minutes: "30", notes: "" });
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("scheduled_interviews").delete().eq("id", id);
    if (error) toast.error(error.message);
    else toast.success("Interview removed.");
  };

  const handleStatusChange = async (id: string, status: string) => {
    await supabase.from("scheduled_interviews").update({ status } as any).eq("id", id);
    toast.success(`Status updated to ${status}`);
    await fetchAll();
  };

  const getCandidateName = (id: string | null) => candidates.find(c => c.id === id)?.name || "Unknown";
  const getCampaignName = (id: string | null) => campaigns.find(c => c.id === id)?.name || "—";

  const statusColor = (s: string) => {
    if (s === "completed") return "bg-emerald-500/20 text-emerald-400";
    if (s === "cancelled") return "bg-red-500/20 text-red-400";
    if (s === "in_progress") return "bg-yellow-500/20 text-yellow-400";
    return "bg-primary/20 text-primary";
  };

  const upcoming = interviews.filter(i => i.status === "scheduled" && new Date(i.scheduled_at) >= new Date());
  const past = interviews.filter(i => i.status !== "scheduled" || new Date(i.scheduled_at) < new Date());

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      <div className="flex-1 ml-64">
        <DashboardHeader />
        <main className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-foreground">Scheduling</h2>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="w-4 h-4 mr-2" />Schedule Interview</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Schedule New Interview</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Candidate *</Label>
                    <Select value={form.candidate_id} onValueChange={v => setForm(f => ({ ...f, candidate_id: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select candidate" /></SelectTrigger>
                      <SelectContent>
                        {candidates.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Campaign (optional)</Label>
                    <Select value={form.campaign_id} onValueChange={v => setForm(f => ({ ...f, campaign_id: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select campaign" /></SelectTrigger>
                      <SelectContent>
                        {campaigns.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Date & Time *</Label>
                    <Input type="datetime-local" value={form.scheduled_at} onChange={e => setForm(f => ({ ...f, scheduled_at: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Duration (minutes)</Label>
                    <Input type="number" value={form.duration_minutes} onChange={e => setForm(f => ({ ...f, duration_minutes: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Notes</Label>
                    <Input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional notes..." />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreate}>Schedule</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Upcoming */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-3">Upcoming Interviews ({upcoming.length})</h3>
            {upcoming.length === 0 ? (
              <div className="glass-card rounded-xl p-8 text-center">
                <Calendar className="w-10 h-10 text-muted-foreground mx-auto mb-2 opacity-40" />
                <p className="text-sm text-muted-foreground">No upcoming interviews scheduled.</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {upcoming.map(i => (
                  <div key={i.id} className="glass-card rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{getCandidateName(i.candidate_id)}</p>
                        <p className="text-xs text-muted-foreground">{getCampaignName(i.campaign_id)}</p>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5" />
                        {format(new Date(i.scheduled_at), "MMM d, yyyy h:mm a")}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        {i.duration_minutes}min
                      </div>
                      <Badge className={statusColor(i.status)}>{i.status}</Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleStatusChange(i.id, "completed")}>Complete</Button>
                      <Button size="sm" variant="outline" onClick={() => handleStatusChange(i.id, "cancelled")}>Cancel</Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(i.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past */}
          {past.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">Past / Other ({past.length})</h3>
              <div className="grid gap-3">
                {past.map(i => (
                  <div key={i.id} className="glass-card rounded-xl p-4 flex items-center justify-between opacity-70">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <User className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{getCandidateName(i.candidate_id)}</p>
                        <p className="text-xs text-muted-foreground">{getCampaignName(i.campaign_id)}</p>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {format(new Date(i.scheduled_at), "MMM d, yyyy h:mm a")}
                      </div>
                      <Badge className={statusColor(i.status)}>{i.status}</Badge>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(i.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Scheduling;
