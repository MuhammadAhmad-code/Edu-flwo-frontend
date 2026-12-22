"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { ErrorState, PageSkeleton } from "@/components/shared/ui-states";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { formatEgpFromPiasters } from "@/lib/formatters";

interface TeacherOverview {
  courses_count: number;
  published_courses_count: number;
  active_students_count: number;
  total_net_earnings_piasters: number;
}

export default function TeacherDashboardPage() {
  const [stats, setStats] = useState<TeacherOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<TeacherOverview>("/teacher/dashboard")
      .then((res) => setStats(res.data))
      .catch((e) => setError(e instanceof Error ? e.message : "تعذر تحميل لوحة المعلم"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="teacher" title="لوحة المعلم — نظرة عامة">
      {loading ? (
        <PageSkeleton cards={4} />
      ) : error || !stats ? (
        <ErrorState message={error ?? "تعذر تحميل الإحصائيات"} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-slate-500">إجمالي الكورسات</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-extrabold">{stats.courses_count}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-slate-500">الكورسات المنشورة</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-extrabold text-emerald-600">
              {stats.published_courses_count}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-slate-500">الطلاب النشطون</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-extrabold text-[#0f4c81]">
              {stats.active_students_count}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-slate-500">صافي الأرباح</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-extrabold text-amber-700">
              {formatEgpFromPiasters(stats.total_net_earnings_piasters)}
            </CardContent>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
