"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { formatEgpFromPiasters } from "@/lib/formatters";

interface EarningRow {
  id: number;
  gross_amount_piasters: number;
  platform_commission_piasters: number;
  teacher_net_piasters: number;
  status: string;
}

export default function TeacherEarningsPage() {
  const [rows, setRows] = useState<EarningRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<EarningRow[]>("/teacher/earnings")
      .then((res) => setRows(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="teacher" title="الأرباح والعمولات">
      {loading ? (
        <PageSkeleton cards={2} />
      ) : rows.length === 0 ? (
        <EmptyState title="لا توجد سجلات أرباح حتى الآن" />
      ) : (
        <div className="space-y-2">
          {rows.map((r) => (
            <Card key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <span>إجمالي: {formatEgpFromPiasters(r.gross_amount_piasters)}</span>
              <span>العمولة: {formatEgpFromPiasters(r.platform_commission_piasters)}</span>
              <span className="font-bold text-emerald-700">الصافي: {formatEgpFromPiasters(r.teacher_net_piasters)}</span>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
