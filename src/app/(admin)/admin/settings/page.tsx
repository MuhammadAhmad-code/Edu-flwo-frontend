"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";

export default function AdminSettingsPage() {
  const [groups, setGroups] = useState<Record<string, Record<string, unknown>>>({});

  useEffect(() => {
    apiRequest<Record<string, Record<string, unknown>>>("/admin/settings")
      .then((res) => setGroups(res.data ?? {}))
      .catch(() => undefined);
  }, []);

  return (
    <DashboardShell role="admin" title="إعدادات المنصة القابلة للتهيئة">
      <div className="space-y-4">
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          القرارات التجارية غير المحسومة (نسبة العمولة، سياسة الاسترجاع، جدول تحويل أرباح المعلمين، بوابة الدفع، حدود الذكاء الاصطناعي) محفوظة كقيم غير مفعّلة حتى اعتمادها رسمياً.
        </p>
        {Object.entries(groups).map(([group, entries]) => (
          <Card key={group} className="rounded-2xl">
            <CardHeader><CardTitle className="text-base uppercase">{group}</CardTitle></CardHeader>
            <CardContent className="space-y-1.5 text-sm">
              {Object.entries(entries).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="font-mono text-xs">{k}</span>
                  <span className="text-xs text-slate-600">{v === null ? "غير محدد بعد (null)" : String(v)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
