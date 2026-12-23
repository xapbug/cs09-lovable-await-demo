import { useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, Phone, BarChart3, Calendar, 
  MessageSquare, Settings, Headphones, LogOut, Megaphone
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: Users, label: "Candidates", path: "/candidates" },
  { icon: Megaphone, label: "Campaigns", path: "/campaigns" },
  { icon: Phone, label: "Call Logs", path: "/call-logs" },
  { icon: Calendar, label: "Scheduling", path: "/scheduling" },
  { icon: MessageSquare, label: "Transcripts", path: "/transcripts" },
  { icon: BarChart3, label: "Analytics", path: "/analytics" },
];

const bottomItems = [
  { icon: Settings, label: "Settings", path: "/settings" },
  { icon: LogOut, label: "Logout", path: "__logout__" },
];

const DashboardSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col z-50">
      {/* Logo */}
      <div className="p-6 flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
        <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
          <Headphones className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-display font-bold text-sidebar-accent-foreground text-lg leading-tight">RecruitAI</h1>
          <p className="text-xs text-sidebar-foreground">Call Agent</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 mt-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary glow-primary"
                  : "text-sidebar-foreground hover:text-sidebar-accent-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              <item.icon className="w-4.5 h-4.5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 space-y-1 border-t border-sidebar-border pt-4">
        {bottomItems.map((item) => {
          const isActive = item.path !== "__logout__" && location.pathname === item.path;
          return (
            <button
              key={item.label}
              onClick={() => {
                if (item.path === "__logout__") {
                  supabase.auth.signOut().then(() => {
                    navigate("/auth");
                  });
                } else {
                  navigate(item.path);
                }
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary glow-primary"
                  : "text-sidebar-foreground hover:text-sidebar-accent-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              <item.icon className="w-4.5 h-4.5" />
              {item.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default DashboardSidebar;
