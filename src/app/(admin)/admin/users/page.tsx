"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";

interface UserRow {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  status: string;
  roles: Array<{ name: string }>;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    apiRequest<UserRow[]>("/admin/users")
      .then((res) => setUsers(res.data ?? []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardShell role="admin" title="إدارة المستخدمين">
      {loading ? (
        <PageSkeleton cards={2} />
      ) : users.length === 0 ? (
        <EmptyState title="لا يوجد مستخدمون" />
      ) : (
        <div className="space-y-2">
          {users.map((u) => (
            <Card key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <p className="font-bold">{u.name}</p>
                <p className="text-xs text-slate-500">
                  {u.email ?? u.phone} • {u.roles.map((r) => r.name).join(", ")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={u.status === "active" ? "default" : "destructive"}>{u.status}</Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await apiRequest(`/admin/users/${u.id}/status`, {
                      method: "PATCH",
                      body: JSON.stringify({ status: u.status === "active" ? "suspended" : "active" }),
                    });
                    load();
                  }}
                >
                  {u.status === "active" ? "إيقاف" : "تفعيل"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
