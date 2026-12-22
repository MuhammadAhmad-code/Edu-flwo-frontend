"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { formatEgpFromPiasters } from "@/lib/formatters";

interface PaymentRow {
  id: number;
  order_number: string;
  amount_piasters: number;
  status: string;
  gateway_driver: string;
  student?: { name: string };
  course?: { title: string };
}

export default function AdminPaymentsPage() {
  const [orders, setOrders] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<PaymentRow[]>("/admin/payments")
      .then((res) => setOrders(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="admin" title="المدفوعات والمعاملات">
      {loading ? (
        <PageSkeleton cards={2} />
      ) : orders.length === 0 ? (
        <EmptyState title="لا توجد معاملات مالية بعد" />
      ) : (
        <div className="space-y-2">
          {orders.map((o) => (
            <Card key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <p className="font-bold">{o.order_number} — {o.course?.title}</p>
                <p className="text-xs text-slate-500">الطالب: {o.student?.name} • المزود: {o.gateway_driver}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#0f4c81]">{formatEgpFromPiasters(o.amount_piasters)}</span>
                <Badge variant="outline">{o.status}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
