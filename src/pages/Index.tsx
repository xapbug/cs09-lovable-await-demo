import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import WelcomeBanner from "@/components/WelcomeBanner";
import StatsCards from "@/components/StatsCards";
import CallsChart from "@/components/CallsChart";
import CampaignStatus from "@/components/CampaignStatus";
import RecentCalls from "@/components/RecentCalls";
import AgentStatus from "@/components/AgentStatus";
import ActiveCampaigns from "@/components/ActiveCampaigns";
import TopCandidates from "@/components/TopCandidates";
import CallButton from "@/components/CallButton";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  // Listen for realtime call updates to refresh dashboard
  useEffect(() => {
    const channel = supabase
      .channel("dashboard-calls")
      .on("postgres_changes", { event: "*", schema: "public", table: "calls" }, () => {
        setRefreshKey(k => k + 1);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "candidates" }, () => {
        setRefreshKey(k => k + 1);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      <div className="flex-1 ml-64">
        <DashboardHeader />
        <main className="p-6 space-y-6">
          <WelcomeBanner />
          <CallButton />
          <StatsCards key={`stats-${refreshKey}`} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <CallsChart />
            </div>
            <CampaignStatus />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <RecentCalls key={`calls-${refreshKey}`} />
            </div>
            <AgentStatus />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ActiveCampaigns />
            <TopCandidates />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
