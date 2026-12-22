"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiRequest, getPrivateEndpointUrl } from "@/lib/api-client";

interface AppStatus {
  id: number;
  full_name: string;
  status: string;
  rejection_reason: string | null;
  has_cv: boolean;
  cv_endpoint: string | null;
}

export default function TeacherApplicationStatusPage() {
  const [apps, setApps] = useState<AppStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<AppStatus[]>("/teacher-applications/my-status")
      .then((res) => setApps(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="teacher" title="حالة طلب الانضمام كمعلم">
      {loading ? (
        <PageSkeleton cards={2} />
      ) : apps.length === 0 ? (
        <EmptyState title="لم تقم بتقديم طلب معلم بعد" />
      ) : (
        <div className="space-y-3">
          {apps.map((a) => (
            <Card key={a.id} className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <span className="font-bold">{a.full_name}</span>
                <Badge>{a.status}</Badge>
              </div>
              {a.rejection_reason ? <p className="text-sm text-red-600">سبب الرفض: {a.rejection_reason}</p> : null}
              {a.has_cv && a.cv_endpoint ? (
                <a
                  href={getPrivateEndpointUrl(a.cv_endpoint)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-xs font-semibold text-[#0f4c81] hover:underline"
                >
                  عرض السيرة الذاتية المرفقة (محمي بالصلاحيات)
                </a>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
