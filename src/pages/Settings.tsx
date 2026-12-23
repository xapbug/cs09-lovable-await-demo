import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import { Settings as SettingsIcon, Phone, Palette, Bell, Shield, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Settings = () => {
  const [vapiPublicKey, setVapiPublicKey] = useState("");
  const [vapiAssistantId, setVapiAssistantId] = useState("");
  const [vapiPhoneNumberId, setVapiPhoneNumberId] = useState("");
  const [companyName, setCompanyName] = useState("RecruitAI");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [callNotifications, setCallNotifications] = useState(true);
  const [autoScore, setAutoScore] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const { data } = await supabase.from("app_settings").select("*");
      if (data) {
        const map = Object.fromEntries((data as any[]).map(r => [r.key, r.value]));
        if (map.vapi_public_key) setVapiPublicKey(map.vapi_public_key);
        if (map.vapi_assistant_id) setVapiAssistantId(map.vapi_assistant_id);
        if (map.vapi_phone_number_id) setVapiPhoneNumberId(map.vapi_phone_number_id);
        if (map.company_name) setCompanyName(map.company_name);
        if (map.email_notifications) setEmailNotifications(map.email_notifications === "true");
        if (map.call_notifications) setCallNotifications(map.call_notifications === "true");
        if (map.auto_score) setAutoScore(map.auto_score === "true");
      }
    };
    loadSettings();
  }, []);

  const saveSetting = async (key: string, value: string) => {
    const { error } = await supabase.from("app_settings").upsert({ key, value, updated_at: new Date().toISOString() } as any, { onConflict: "key" });
    if (error) throw error;
  };

  const handleSaveVapi = async () => {
    setSaving(true);
    try {
      await Promise.all([
        saveSetting("vapi_public_key", vapiPublicKey),
        saveSetting("vapi_assistant_id", vapiAssistantId),
        saveSetting("vapi_phone_number_id", vapiPhoneNumberId),
      ]);
      toast.success("Voice agent settings saved!");
    } catch (e: any) {
      toast.error(e.message);
    }
    setSaving(false);
  };

  const handleSaveGeneral = async () => {
    setSaving(true);
    try {
      await Promise.all([
        saveSetting("company_name", companyName),
        saveSetting("email_notifications", String(emailNotifications)),
        saveSetting("call_notifications", String(callNotifications)),
        saveSetting("auto_score", String(autoScore)),
      ]);
      toast.success("General settings saved!");
    } catch (e: any) {
      toast.error(e.message);
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      <div className="flex-1 ml-64">
        <DashboardHeader />
        <main className="p-6 space-y-6">
          <h2 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <SettingsIcon className="w-6 h-6" /> Settings
          </h2>

          <Tabs defaultValue="voice" className="w-full">
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="voice" className="flex items-center gap-2"><Phone className="w-4 h-4" />Voice Agent</TabsTrigger>
              <TabsTrigger value="general" className="flex items-center gap-2"><Palette className="w-4 h-4" />General</TabsTrigger>
              <TabsTrigger value="notifications" className="flex items-center gap-2"><Bell className="w-4 h-4" />Notifications</TabsTrigger>
              <TabsTrigger value="security" className="flex items-center gap-2"><Shield className="w-4 h-4" />Security</TabsTrigger>
            </TabsList>

            {/* Voice Agent Tab */}
            <TabsContent value="voice" className="mt-6">
              <div className="glass-card rounded-xl p-6 space-y-6 max-w-2xl">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">Vapi Voice Agent Configuration</h3>
                  <p className="text-sm text-muted-foreground">Configure your Vapi integration for AI-powered screening calls.</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label>Vapi Public Key</Label>
                    <Input value={vapiPublicKey} onChange={e => setVapiPublicKey(e.target.value)} placeholder="Enter your Vapi public key..." />
                    <p className="text-xs text-muted-foreground mt-1">Found in your Vapi dashboard → Settings → API Keys</p>
                  </div>
                  <div>
                    <Label>Assistant ID</Label>
                    <Input value={vapiAssistantId} onChange={e => setVapiAssistantId(e.target.value)} placeholder="Enter your Vapi assistant ID..." />
                    <p className="text-xs text-muted-foreground mt-1">The ID of your configured screening assistant in Vapi</p>
                  </div>
                  <div>
                    <Label>Phone Number ID</Label>
                    <Input value={vapiPhoneNumberId} onChange={e => setVapiPhoneNumberId(e.target.value)} placeholder="Enter your Vapi phone number ID..." />
                    <p className="text-xs text-muted-foreground mt-1">The phone number ID from Vapi to use for outbound calls</p>
                  </div>
                </div>
                <Button onClick={handleSaveVapi} disabled={saving}>
                  <Save className="w-4 h-4 mr-2" />{saving ? "Saving..." : "Save Voice Settings"}
                </Button>
              </div>
            </TabsContent>

            {/* General Tab */}
            <TabsContent value="general" className="mt-6">
              <div className="glass-card rounded-xl p-6 space-y-6 max-w-2xl">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">Dashboard Settings</h3>
                  <p className="text-sm text-muted-foreground">Customize the look and feel of your dashboard.</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label>Company Name</Label>
                    <Input value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Your company name" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Dark Mode</Label>
                      <p className="text-xs text-muted-foreground">Enable dark theme for the dashboard</p>
                    </div>
                    <Switch checked={darkMode} onCheckedChange={setDarkMode} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-Score Candidates</Label>
                      <p className="text-xs text-muted-foreground">Automatically score candidates after screening calls</p>
                    </div>
                    <Switch checked={autoScore} onCheckedChange={setAutoScore} />
                  </div>
                </div>
                <Button onClick={handleSaveGeneral} disabled={saving}>
                  <Save className="w-4 h-4 mr-2" />{saving ? "Saving..." : "Save General Settings"}
                </Button>
              </div>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications" className="mt-6">
              <div className="glass-card rounded-xl p-6 space-y-6 max-w-2xl">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">Notification Preferences</h3>
                  <p className="text-sm text-muted-foreground">Control how you receive alerts and updates.</p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Email Notifications</Label>
                      <p className="text-xs text-muted-foreground">Receive email alerts for completed calls and new candidates</p>
                    </div>
                    <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Call Completion Alerts</Label>
                      <p className="text-xs text-muted-foreground">Get notified when a screening call finishes</p>
                    </div>
                    <Switch checked={callNotifications} onCheckedChange={setCallNotifications} />
                  </div>
                </div>
                <Button onClick={handleSaveGeneral} disabled={saving}>
                  <Save className="w-4 h-4 mr-2" />{saving ? "Saving..." : "Save Notification Settings"}
                </Button>
              </div>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security" className="mt-6">
              <div className="glass-card rounded-xl p-6 space-y-6 max-w-2xl">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">Security & Access</h3>
                  <p className="text-sm text-muted-foreground">Manage security settings for your account.</p>
                </div>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-muted/50 border border-border">
                    <p className="text-sm text-foreground font-medium">API Keys</p>
                    <p className="text-xs text-muted-foreground mt-1">Your private API key (VAPI_API_KEY) is securely stored as a server-side secret and never exposed to the browser.</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 border border-border">
                    <p className="text-sm text-foreground font-medium">Data Access</p>
                    <p className="text-xs text-muted-foreground mt-1">All database tables are protected with Row-Level Security policies. Add authentication to restrict access per recruiter.</p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
};

export default Settings;
