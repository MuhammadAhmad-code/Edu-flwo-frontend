"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { formatArabicDate } from "@/lib/formatters";

interface AuditRow {
  id: number;
  action: string;
  actor_role: string | null;
  auditable_type: string | null;
  auditable_id: number | null;
  created_at: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<AuditRow[]>("/admin/audit-logs")
      .then((res) => setLogs(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="admin" title="سجل التدقيق الأمني">
      {loading ? (
        <PageSkeleton cards={2} />
      ) : logs.length === 0 ? (
        <EmptyState title="لا توجد سجلات تدقيق بعد" />
      ) : (
        <div className="space-y-2">
          {logs.map((l) => (
            <Card key={l.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
              <span className="font-mono font-bold text-[#0f4c81]">{l.action}</span>
              <span className="text-slate-600">{l.auditable_type} #{l.auditable_id}</span>
              <span className="text-slate-500">{formatArabicDate(l.created_at)}</span>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
