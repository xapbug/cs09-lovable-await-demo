import { Progress } from "@/components/ui/progress";

const campaigns = [
  { name: "Senior React Developers", role: "Frontend", total: 250, called: 198, qualified: 87, progress: 79 },
  { name: "Product Managers Q1", role: "Product", total: 120, called: 55, qualified: 28, progress: 46 },
  { name: "DevOps Engineers Batch", role: "Engineering", total: 180, called: 180, qualified: 112, progress: 100 },
  { name: "UX Research Team", role: "Design", total: 90, called: 32, qualified: 18, progress: 36 },
];

const ActiveCampaigns = () => {
  return (
    <div className="glass-card rounded-xl p-6 animate-slide-in" style={{ animationDelay: "560ms" }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display font-semibold text-foreground text-lg">Active Campaigns</h3>
          <p className="text-sm text-muted-foreground">Current recruitment campaigns</p>
        </div>
        <button className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-lg font-medium hover:opacity-90 transition-opacity">
          + New Campaign
        </button>
      </div>

      <div className="space-y-4">
        {campaigns.map((c) => (
          <div key={c.name} className="p-3.5 rounded-lg bg-secondary/40">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm font-medium text-foreground">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.role}</p>
              </div>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  c.progress === 100
                    ? "bg-success/15 text-success"
                    : "bg-primary/15 text-primary"
                }`}
              >
                {c.progress === 100 ? "Completed" : "In Progress"}
              </span>
            </div>
            <Progress value={c.progress} className="h-1.5 bg-muted [&>div]:bg-primary" />
            <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
              <span>Total: <span className="text-foreground font-medium">{c.total}</span></span>
              <span>Called: <span className="text-foreground font-medium">{c.called}</span></span>
              <span>Qualified: <span className="text-success font-medium">{c.qualified}</span></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActiveCampaigns;
