"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";

interface NotificationRow {
  id: string;
  data: { title?: string; message?: string };
  read_at: string | null;
}

export default function StudentNotificationsPage() {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    apiRequest<NotificationRow[]>("/notifications")
      .then((res) => setItems(res.data ?? []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardShell role="student" title="الإشعارات">
      <div className="mb-4 flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            await apiRequest("/notifications/read-all", { method: "POST" });
            load();
          }}
        >
          تعليم الكل كمقروء
        </Button>
      </div>
      {loading ? (
        <PageSkeleton cards={2} />
      ) : items.length === 0 ? (
        <EmptyState title="لا توجد إشعارات حالياً" />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <Card key={n.id} className="p-4">
              <p className="font-bold">{n.data?.title ?? "إشعار"}</p>
              <p className="text-sm text-slate-600">{n.data?.message}</p>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
