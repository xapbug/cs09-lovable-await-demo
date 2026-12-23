import { Activity, Mic, Volume2, Brain } from "lucide-react";

const AgentStatus = () => {
  return (
    <div className="glass-card rounded-xl p-6 animate-slide-in" style={{ animationDelay: "560ms" }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display font-semibold text-foreground text-lg">AI Agent Status</h3>
          <p className="text-sm text-muted-foreground">Real-time voice agent monitoring</p>
        </div>
        <span className="flex items-center gap-2 text-xs font-medium text-success">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse-glow" />
          Online
        </span>
      </div>

      <div className="space-y-4">
        {/* Active Call */}
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Mic className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-foreground">Active Call</span>
          </div>
          <p className="text-xs text-muted-foreground">Speaking with <span className="text-foreground">Sarah Chen</span> — Senior Developer screening</p>
          <div className="flex items-center gap-2 mt-2">
            <Volume2 className="w-3.5 h-3.5 text-primary animate-pulse" />
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full animate-pulse" style={{ width: "65%" }} />
            </div>
            <span className="text-xs text-muted-foreground">2:34</span>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-secondary/50">
            <div className="flex items-center gap-1.5 mb-1">
              <Activity className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs text-muted-foreground">Calls Today</span>
            </div>
            <p className="text-lg font-display font-bold text-foreground">47</p>
          </div>
          <div className="p-3 rounded-lg bg-secondary/50">
            <div className="flex items-center gap-1.5 mb-1">
              <Brain className="w-3.5 h-3.5 text-accent" />
              <span className="text-xs text-muted-foreground">Avg. Score</span>
            </div>
            <p className="text-lg font-display font-bold text-foreground">84.2%</p>
          </div>
        </div>

        {/* Queue */}
        <div>
          <p className="text-xs text-muted-foreground mb-2">Queue</p>
          <div className="space-y-1.5">
            {["Michael Park — Product Manager", "Emma Wilson — UX Designer", "James Liu — Data Analyst"].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-md bg-secondary/30 text-xs">
                <span className="text-foreground">{item}</span>
                <span className="text-muted-foreground">#{i + 2}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentStatus;
