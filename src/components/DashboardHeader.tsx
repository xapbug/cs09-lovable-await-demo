import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bell, X, LogOut, Settings, User, Mail, Calendar, Shield } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";

interface SearchResult {
  id: string;
  type: "candidate" | "campaign";
  title: string;
  subtitle: string;
}

interface Notification {
  id: string;
  message: string;
  time: string;
  type: "call" | "campaign" | "candidate";
}

const DashboardHeader = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searching, setSearching] = useState(false);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [userEmail, setUserEmail] = useState("");
  const [userInitials, setUserInitials] = useState("U");
  const [userName, setUserName] = useState("User");
  const [userCreatedAt, setUserCreatedAt] = useState("");
  const [userProvider, setUserProvider] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  // Get logged-in user info
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        const name = user.user_metadata?.full_name || user.email?.split("@")[0] || "User";
        setUserName(name);
        setUserEmail(user.email || "");
        setUserCreatedAt(new Date(user.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }));
        setUserProvider(user.app_metadata?.provider || "email");
        const parts = name.split(" ");
        setUserInitials(
          parts.length >= 2
            ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
            : name.substring(0, 2).toUpperCase()
        );
      }
    });
  }, []);

  // Fetch recent notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      const { data: calls } = await supabase
        .from("calls")
        .select("id, status, created_at, candidates(name)")
        .order("created_at", { ascending: false })
        .limit(10);

      const { data: campaigns } = await supabase
        .from("campaigns")
        .select("id, name, status, updated_at")
        .order("updated_at", { ascending: false })
        .limit(5);

      const notifs: Notification[] = [];

      calls?.forEach((call: any) => {
        const candidateName = call.candidates?.name || "Unknown";
        notifs.push({
          id: call.id,
          message: `Call ${call.status} with ${candidateName}`,
          time: formatDistanceToNow(new Date(call.created_at), { addSuffix: true }),
          type: "call",
        });
      });

      campaigns?.forEach((c: any) => {
        notifs.push({
          id: c.id,
          message: `Campaign "${c.name}" is ${c.status}`,
          time: formatDistanceToNow(new Date(c.updated_at), { addSuffix: true }),
          type: "campaign",
        });
      });

      notifs.sort((a, b) => a.time.localeCompare(b.time));
      setNotifications(notifs.slice(0, 15));
      setUnreadCount(Math.min(notifs.length, 5));
    };

    fetchNotifications();
  }, []);

  // Search candidates & campaigns
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setShowSearch(false);
      return;
    }

    const timeout = setTimeout(async () => {
      setSearching(true);
      const query = `%${searchQuery}%`;

      const [candidatesRes, campaignsRes] = await Promise.all([
        supabase
          .from("candidates")
          .select("id, name, role, email")
          .or(`name.ilike.${query},email.ilike.${query},role.ilike.${query}`)
          .limit(5),
        supabase
          .from("campaigns")
          .select("id, name, target_role, status")
          .or(`name.ilike.${query},target_role.ilike.${query}`)
          .limit(5),
      ]);

      const results: SearchResult[] = [];

      candidatesRes.data?.forEach((c) => {
        results.push({
          id: c.id,
          type: "candidate",
          title: c.name,
          subtitle: c.role || c.email || "Candidate",
        });
      });

      campaignsRes.data?.forEach((c) => {
        results.push({
          id: c.id,
          type: "campaign",
          title: c.name,
          subtitle: `${c.target_role || "Campaign"} · ${c.status}`,
        });
      });

      setSearchResults(results);
      setShowSearch(true);
      setSearching(false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchQuery]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowSearch(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifications(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUserMenu(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleResultClick = (result: SearchResult) => {
    setShowSearch(false);
    setSearchQuery("");
    if (result.type === "candidate") {
      navigate("/candidates");
    } else {
      navigate("/campaigns");
    }
  };

  return (
    <header className="h-16 border-b border-border flex items-center justify-between px-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-foreground">Dashboard</h2>
        <p className="text-xs text-muted-foreground">AI Recruitment Call Agent Overview</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative" ref={searchRef}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search candidates, campaigns..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-secondary border border-border rounded-lg pl-9 pr-8 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary w-72"
          />
          {searchQuery && (
            <button
              onClick={() => { setSearchQuery(""); setShowSearch(false); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {showSearch && (
            <div className="absolute top-full mt-2 left-0 w-full bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden">
              {searching ? (
                <div className="p-4 text-sm text-muted-foreground text-center">Searching...</div>
              ) : searchResults.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground text-center">No results found</div>
              ) : (
                searchResults.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => handleResultClick(r)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary/50 transition-colors text-left"
                  >
                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                      r.type === "candidate" ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent"
                    }`}>
                      {r.type === "candidate" ? "CND" : "CMP"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{r.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{r.subtitle}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setUnreadCount(0);
            }}
            className="relative p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <Bell className="w-5 h-5 text-muted-foreground" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute top-full mt-2 right-0 w-80 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-sm font-semibold text-foreground">Notifications</p>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground text-center">No notifications</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="px-4 py-3 hover:bg-secondary/50 transition-colors border-b border-border last:border-0">
                      <p className="text-sm text-foreground">{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative pl-3 border-l border-border" ref={userRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-secondary transition-colors"
          >
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-accent text-accent-foreground text-xs font-semibold">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-foreground">{userName}</p>
              <p className="text-xs text-muted-foreground">{userEmail}</p>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute top-full mt-2 right-0 w-64 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden">
              <div className="px-4 py-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-accent text-accent-foreground text-sm font-semibold">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{userName}</p>
                    <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
                  </div>
                </div>
              </div>
              <div className="py-1">
                <button
                  onClick={() => { setShowUserMenu(false); navigate("/settings"); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-secondary/50 transition-colors"
                >
                  <Settings className="w-4 h-4 text-muted-foreground" />
                  Settings
                </button>
                <button
                  onClick={() => setShowProfile(!showProfile)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-secondary/50 transition-colors"
                >
                  <User className="w-4 h-4 text-muted-foreground" />
                  My Profile
                </button>
              </div>

              {showProfile && (
                <div className="border-t border-border px-4 py-3 space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase text-muted-foreground font-medium">Email</p>
                      <p className="text-sm text-foreground truncate">{userEmail}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase text-muted-foreground font-medium">Full Name</p>
                      <p className="text-sm text-foreground truncate">{userName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase text-muted-foreground font-medium">Member Since</p>
                      <p className="text-sm text-foreground">{userCreatedAt}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Shield className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase text-muted-foreground font-medium">Auth Provider</p>
                      <p className="text-sm text-foreground capitalize">{userProvider}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="border-t border-border py-1">
                <button
                  onClick={() => {
                    supabase.auth.signOut().then(() => navigate("/auth"));
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
