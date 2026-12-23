import { Headphones, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";

const WelcomeBanner = () => {
  const navigate = useNavigate();

  return (
    <div className="relative overflow-hidden rounded-xl gradient-primary p-6 animate-slide-in">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_50%,rgba(255,255,255,0.12),transparent_60%)]" />
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-primary-foreground/80">Welcome back, John 👋</p>
          <h2 className="font-display text-2xl font-bold text-primary-foreground mt-1">
            AI Recruitment Agent is Active
          </h2>
          <p className="text-sm text-primary-foreground/70 mt-2 max-w-lg">
            Your AI agent has screened <span className="font-semibold text-primary-foreground">47 candidates</span> today 
            and scheduled <span className="font-semibold text-primary-foreground">12 interviews</span>. Campaign "Senior React Developers" is 79% complete.
          </p>
          <button
            onClick={() => navigate("/campaigns")}
            className="mt-4 inline-flex items-center gap-2 bg-primary-foreground/15 hover:bg-primary-foreground/25 backdrop-blur-sm text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg transition-colors border border-primary-foreground/20 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            Launch New Campaign
          </button>
        </div>
        <div className="hidden lg:flex items-center justify-center w-28 h-28 rounded-2xl bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20">
          <Headphones className="w-14 h-14 text-primary-foreground/80" />
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner;
