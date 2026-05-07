import { useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";

export function SettingsPage() {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState({
    matches: true,
    messages: true,
    marketing: false
  });

  return (
    <div className="max-w-2xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      <div className="space-y-2">
        <h1 className="text-4xl font-display font-black tracking-tight">Settings</h1>
        <p className="text-lg text-muted-foreground">Manage your identity and preferences.</p>
      </div>

      <div className="space-y-8">
        {/* Account Section */}
        <section className="glass-card rounded-[2.5rem] p-10 space-y-8">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] border-b border-white/5 pb-6">Account Identity</h3>
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                <p className="text-sm font-bold">Email Address</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <button className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline">Change</button>
            </div>
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                <p className="text-sm font-bold">Verification Status</p>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                  <p className="text-xs text-muted-foreground">Identity Verified</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Notifications Section */}
        <section className="glass-card rounded-[2.5rem] p-10 space-y-8">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] border-b border-white/5 pb-6">Preferences</h3>
          <div className="space-y-6">
            {Object.entries(notifications).map(([key, enabled]) => (
              <div key={key} className="flex justify-between items-center">
                <p className="text-sm font-bold capitalize">{key} Notifications</p>
                <button
                  onClick={() => setNotifications(prev => ({ ...prev, [key]: !enabled }))}
                  className={`w-12 h-6 rounded-full transition-all duration-300 relative ${enabled ? 'bg-primary' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${enabled ? 'left-7' : 'left-1'}`} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Danger Zone */}
        <section className="glass-card rounded-[2.5rem] p-10 space-y-8 border-red-500/20">
          <h3 className="text-[10px] font-black text-red-400 uppercase tracking-[0.4em] border-b border-red-500/10 pb-6">Danger Zone</h3>
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1">
                <p className="text-sm font-bold">Delete Account</p>
                <p className="text-xs text-muted-foreground">Permanently remove your data and psychometric profile.</p>
              </div>
              <button className="px-6 py-2 rounded-full border border-red-500/30 text-red-400 text-[10px] font-black uppercase tracking-widest hover:bg-red-500/10 transition-all">
                Delete Forever
              </button>
            </div>
          </div>
        </section>
      </div>

      <div className="flex justify-center pt-8">
        <button onClick={logout} className="text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:text-white transition-colors">
          Sign out of Sonder
        </button>
      </div>
    </div>
  );
}
