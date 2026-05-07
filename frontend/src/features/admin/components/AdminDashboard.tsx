import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../api";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-4xl font-bold font-display">{value.toLocaleString()}</p>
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
    <div className="space-y-10 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Platform overview</p>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-6 h-24 animate-pulse" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={stats.total_users} />
          <StatCard label="Verified" value={stats.verified_users} />
          <StatCard label="Paid" value={stats.paid_users} />
          <StatCard label="Matches Generated" value={stats.total_matches} />
        </div>
      ) : null}

      <div className="space-y-4">
        <h2 className="text-xl font-semibold font-display">Recent Registrations</h2>
        {usersLoading ? (
          <div className="animate-pulse h-64 bg-card rounded-2xl border border-border" />
        ) : (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-secondary/50">
                <tr>
                  {["Email", "Verified", "Paid", "Admin", "Joined"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-medium text-muted-foreground">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(users ?? []).map((u) => (
                  <tr key={u.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block h-2 w-2 rounded-full ${u.is_email_verified ? "bg-accent" : "bg-muted-foreground/40"}`} />
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block h-2 w-2 rounded-full ${u.has_paid ? "bg-accent" : "bg-muted-foreground/40"}`} />
                    </td>
                    <td className="px-4 py-3">
                      {u.is_admin && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">admin</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(u.joined_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
