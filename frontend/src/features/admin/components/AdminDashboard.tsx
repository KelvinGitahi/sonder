import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../api";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass-card rounded-3xl p-8 space-y-2">
      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{label}</p>
      <p className="text-4xl font-display font-black text-white">{value.toLocaleString()}</p>
    </div>
  );
}

export function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: adminApi.getStats,
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: adminApi.getUsers,
  });

  return (
    <div className="space-y-12 py-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      <div className="space-y-2">
        <h1 className="text-5xl font-display font-black tracking-tight">Admin Terminal</h1>
        <p className="text-xl text-muted-foreground">Global platform telemetry.</p>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-card rounded-3xl p-8 h-32 animate-pulse" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <StatCard label="Total Users" value={stats.total_users} />
          <StatCard label="Verified Identities" value={stats.verified_users} />
          <StatCard label="Paid Members" value={stats.paid_users} />
          <StatCard label="Active Harmonics" value={stats.total_matches} />
        </div>
      ) : null}

      <div className="space-y-6">
        <h2 className="text-xs font-black text-muted-foreground uppercase tracking-[0.4em] ml-2">Registry Activity</h2>
        {usersLoading ? (
          <div className="glass-card rounded-[2.5rem] h-96 animate-pulse" />
        ) : (
          <div className="glass-card rounded-[2.5rem] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-white/5 bg-white/5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                  <tr>
                    {["User Identity", "Verified", "Paid", "Admin", "Joined"].map((h) => (
                      <th key={h} className="px-8 py-6">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(users ?? []).map((u) => (
                    <tr key={u.id} className="hover:bg-white/3 transition-colors group">
                      <td className="px-8 py-6 font-mono text-xs text-muted-foreground group-hover:text-white transition-colors">{u.email}</td>
                      <td className="px-8 py-6">
                        <div className={`w-2 h-2 rounded-full ${u.is_email_verified ? "bg-accent shadow-[0_0_10px_rgba(255,191,0,0.5)]" : "bg-white/10"}`} />
                      </td>
                      <td className="px-8 py-6">
                        <div className={`w-2 h-2 rounded-full ${u.has_paid ? "bg-primary shadow-[0_0_10px_rgba(139,92,246,0.5)]" : "bg-white/10"}`} />
                      </td>
                      <td className="px-8 py-6">
                        {u.is_admin ? (
                          <span className="text-[10px] font-black bg-white/10 text-white px-3 py-1 rounded-full border border-white/10">ROOT</span>
                        ) : (
                          <span className="text-[10px] font-bold text-muted-foreground opacity-30">USER</span>
                        )}
                      </td>
                      <td className="px-8 py-6 text-xs text-muted-foreground">
                        {new Date(u.joined_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
