import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star } from "lucide-react";

const candidates = [
  { name: "David Kim", role: "Frontend Dev", score: 95, skills: ["React", "TypeScript"], status: "Interview Scheduled" },
  { name: "Sarah Chen", role: "Senior Developer", score: 92, skills: ["Node.js", "AWS"], status: "Screening Complete" },
  { name: "Michael Park", role: "Product Manager", score: 87, skills: ["Agile", "Analytics"], status: "Screening Complete" },
  { name: "Lisa Adams", role: "DevOps Engineer", score: 85, skills: ["Docker", "K8s"], status: "Pending Call" },
];

const TopCandidates = () => {
  return (
    <div className="glass-card rounded-xl p-6 animate-slide-in" style={{ animationDelay: "640ms" }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display font-semibold text-foreground text-lg">Top Candidates</h3>
          <p className="text-sm text-muted-foreground">Highest scoring this week</p>
        </div>
        <button className="text-xs text-primary font-medium hover:underline">View All</button>
      </div>

      <div className="space-y-3">
        {candidates.map((c, i) => {
          const initials = c.name.split(" ").map((n) => n[0]).join("");
          return (
            <div key={c.name} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/40 hover:bg-secondary/70 transition-colors">
              <div className="relative">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-muted text-muted-foreground text-xs font-medium">{initials}</AvatarFallback>
                </Avatar>
                {i === 0 && (
                  <Star className="absolute -top-1 -right-1 w-4 h-4 text-warning fill-warning" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground">{c.name}</p>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                    c.score >= 90 ? "bg-success/15 text-success" : "bg-primary/15 text-primary"
                  }`}>
                    {c.score}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{c.role}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  {c.skills.map((s) => (
                    <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{s}</span>
                  ))}
                  <span className="text-[10px] text-accent ml-auto">{c.status}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TopCandidates;
