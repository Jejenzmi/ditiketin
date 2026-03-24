import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Search, Shield, ShieldCheck, Users, Store, UserCheck, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import ConfirmDialog from "@/components/ConfirmDialog";

interface UserWithRole {
  user_id: string;
  full_name: string | null;
  phone: string | null;
  created_at: string;
  role: string;
}

const AdminManageRoles = () => {
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updating, setUpdating] = useState<string | null>(null);
  const [roleChangeTarget, setRoleChangeTarget] = useState<{ userId: string; name: string; newRole: "merchant" | "user" } | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    // Get all profiles (superadmin has access via RLS)
    const { data: profiles, error: pErr } = await supabase
      .from("profiles")
      .select("user_id, full_name, phone, created_at")
      .order("created_at", { ascending: false });

    if (pErr) {
      toast.error("Gagal memuat data pengguna");
      setLoading(false);
      return;
    }

    // Get all roles
    const { data: roles } = await supabase
      .from("user_roles")
      .select("user_id, role");

    const roleMap = new Map<string, string>();
    roles?.forEach((r) => roleMap.set(r.user_id, r.role));

    const combined = (profiles || []).map((p) => ({
      ...p,
      role: roleMap.get(p.user_id) || "user",
    }));

    setUsers(combined);
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const updateRole = async (userId: string, newRole: "merchant" | "user") => {
    setUpdating(userId);
    // Delete existing role then insert new one
    const { error: delErr } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId);

    // Use insert for the new role
    const { error: insErr } = await supabase
      .from("user_roles")
      .insert({ user_id: userId, role: newRole });

    setUpdating(null);
    if (delErr || insErr) {
      toast.error("Gagal mengubah role");
      return;
    }
    toast.success(`Role berhasil diubah ke ${newRole}`);
    fetchUsers();
  };

  const filtered = users.filter(
    (u) =>
      (u.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      u.user_id.toLowerCase().includes(search.toLowerCase())
  );

  const roleConfig = {
    superadmin: { icon: Shield, color: "text-destructive", bg: "bg-destructive/10", label: "Superadmin" },
    merchant: { icon: Store, color: "text-accent", bg: "bg-accent/10", label: "Merchant" },
    user: { icon: UserCheck, color: "text-primary", bg: "bg-primary/10", label: "User" },
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground font-display">Kelola Role Pengguna</h1>
            <p className="text-sm text-muted-foreground">Upgrade user menjadi Merchant atau sebaliknya</p>
          </div>
        </div>
      </motion.div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari berdasarkan nama..."
          className="pl-10 h-11 rounded-xl"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {(["superadmin", "merchant", "user"] as const).map((r) => {
          const config = roleConfig[r];
          const count = users.filter((u) => u.role === r).length;
          return (
            <div key={r} className="bg-card rounded-xl border border-border p-4 shadow-sm">
              <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center mb-2`}>
                <config.icon className={`w-4 h-4 ${config.color}`} />
              </div>
              <p className="text-2xl font-bold text-foreground">{count}</p>
              <p className="text-xs text-muted-foreground">{config.label}</p>
            </div>
          );
        })}
      </div>

      {/* Users list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-7 h-7 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Nama</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground hidden md:table-cell">Phone</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Role</th>
                  <th className="text-right py-3 px-4 font-semibold text-foreground">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const config = roleConfig[u.role as keyof typeof roleConfig] || roleConfig.user;
                  return (
                    <tr key={u.user_id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-medium text-foreground">{u.full_name || "—"}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">{u.user_id.slice(0, 8)}...</p>
                      </td>
                      <td className="py-3 px-4 hidden md:table-cell text-muted-foreground">{u.phone || "—"}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${config.bg} ${config.color}`}>
                          <config.icon className="w-3 h-3" />
                          {config.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {u.role === "superadmin" ? (
                          <span className="text-xs text-muted-foreground">—</span>
                        ) : u.role === "user" ? (
                          <Button
                            size="sm"
                            onClick={() => setRoleChangeTarget({ userId: u.user_id, name: u.full_name || u.user_id, newRole: "merchant" })}
                            disabled={updating === u.user_id}
                            className="h-8 text-xs rounded-lg bg-accent/10 text-accent hover:bg-accent/20 border-0 shadow-none"
                            variant="outline"
                          >
                            {updating === u.user_id ? <Loader2 className="w-3 h-3 animate-spin" /> : "→ Merchant"}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => setRoleChangeTarget({ userId: u.user_id, name: u.full_name || u.user_id, newRole: "user" })}
                            disabled={updating === u.user_id}
                            className="h-8 text-xs rounded-lg bg-primary/10 text-primary hover:bg-primary/20 border-0 shadow-none"
                            variant="outline"
                          >
                            {updating === u.user_id ? <Loader2 className="w-3 h-3 animate-spin" /> : "→ User"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-muted-foreground">Tidak ada pengguna ditemukan</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={!!roleChangeTarget}
        onOpenChange={(open) => { if (!open) setRoleChangeTarget(null); }}
        title="Ubah Role?"
        description={`Role "${roleChangeTarget?.name}" akan diubah ke ${roleChangeTarget?.newRole === "merchant" ? "Merchant" : "User"}.`}
        confirmLabel="Ya, Ubah"
        onConfirm={() => roleChangeTarget && updateRole(roleChangeTarget.userId, roleChangeTarget.newRole)}
      />
    </div>
  );
};

export default AdminManageRoles;
