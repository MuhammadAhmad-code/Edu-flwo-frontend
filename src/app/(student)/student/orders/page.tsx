"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { formatArabicDate, formatEgpFromPiasters } from "@/lib/formatters";

interface OrderItem {
  id: number;
  order_number: string;
  amount_piasters: number;
  status: string;
  gateway_driver: string;
  created_at: string;
  course?: { title: string };
}

export default function StudentOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<OrderItem[]>("/orders")
      .then((res) => setOrders(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="student" title="المشتريات والمعاملات">
      {loading ? (
        <PageSkeleton cards={2} />
      ) : orders.length === 0 ? (
        <EmptyState title="لا توجد طلبات شراء حتى الآن" />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Card key={o.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-bold">{o.course?.title}</p>
                <p className="text-xs text-slate-500">
                  رقم الطلب: {o.order_number} • {formatArabicDate(o.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-[#0f4c81]">
                  {formatEgpFromPiasters(o.amount_piasters)}
                </span>
                <Badge variant="outline">{o.status}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
