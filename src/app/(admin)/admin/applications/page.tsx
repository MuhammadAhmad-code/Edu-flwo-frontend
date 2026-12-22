"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest, getPrivateEndpointUrl } from "@/lib/api-client";

interface AppRow {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  bio: string;
  status: string;
  has_cv: boolean;
  cv_endpoint: string | null;
}

export default function AdminTeacherApplicationsPage() {
  const [apps, setApps] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  function load() {
    apiRequest<AppRow[]>("/admin/teacher-applications")
      .then((res) => setApps(res.data ?? []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(id: number) {
    const res = await apiRequest(`/admin/teacher-applications/${id}/approve`, { method: "POST" });
    setMsg(res.message);
    load();
  }

  async function reject(id: number) {
    const res = await apiRequest(`/admin/teacher-applications/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ rejection_reason: "لم تستوفِ الشروط المطلوبة حالياً." }),
    });
    setMsg(res.message);
    load();
  }

  return (
    <DashboardShell role="admin" title="إدارة طلبات المعلمين">
      {msg ? <p className="mb-4 rounded-lg bg-slate-100 p-3 text-sm">{msg}</p> : null}
      {loading ? (
        <PageSkeleton cards={2} />
      ) : apps.length === 0 ? (
        <EmptyState title="لا توجد طلبات معلمين" />
      ) : (
        <div className="space-y-3">
          {apps.map((a) => (
            <Card key={a.id} className="space-y-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold">{a.full_name}</p>
                  <p className="text-xs text-slate-500">{a.email} • {a.phone}</p>
                </div>
                <Badge>{a.status}</Badge>
              </div>
              <p className="text-sm text-slate-700">{a.bio}</p>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {a.has_cv && a.cv_endpoint ? (
                  <a
                    href={getPrivateEndpointUrl(a.cv_endpoint)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0f4c81] hover:bg-slate-50"
                  >
                    عرض السيرة الذاتية (PDF محمي)
                  </a>
                ) : null}
                {a.status === "pending" ? (
                  <>
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => void approve(a.id)}>
                      اعتماد
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => void reject(a.id)}>
                      رفض
                    </Button>
                  </>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
