"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { ErrorState, PageSkeleton } from "@/components/shared/ui-states";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { formatEgpFromPiasters } from "@/lib/formatters";

interface AdminAnalytics {
  total_students: number;
  total_teachers: number;
  pending_teacher_applications: number;
  total_courses: number;
  published_courses: number;
  sales_total_piasters: number;
  platform_commission_piasters: number;
  teacher_earnings_piasters: number;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<AdminAnalytics>("/admin/analytics/overview")
      .then((res) => setData(res.data))
      .catch((e) => setError(e instanceof Error ? e.message : "تعذر تحميل التحليلات"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="admin" title="لوحة الإدارة — التحليلات المباشرة">
      {loading ? (
        <PageSkeleton cards={4} />
      ) : error || !data ? (
        <ErrorState message={error ?? "تعذر تحميل البيانات"} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">إجمالي الطلاب</CardTitle></CardHeader><CardContent className="text-2xl font-extrabold">{data.total_students}</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">المعلمون المعتمدون</CardTitle></CardHeader><CardContent className="text-2xl font-extrabold">{data.total_teachers}</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">طلبات معلمين قيد المراجعة</CardTitle></CardHeader><CardContent className="text-2xl font-extrabold text-amber-600">{data.pending_teacher_applications}</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">إجمالي الكورسات (المنشور)</CardTitle></CardHeader><CardContent className="text-2xl font-extrabold">{data.total_courses} ({data.published_courses})</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">إجمالي المبيعات</CardTitle></CardHeader><CardContent className="text-xl font-extrabold text-[#0f4c81]">{formatEgpFromPiasters(data.sales_total_piasters)}</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">عمولة المنصة</CardTitle></CardHeader><CardContent className="text-xl font-extrabold text-emerald-700">{formatEgpFromPiasters(data.platform_commission_piasters)}</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-slate-500">أرباح المعلمين</CardTitle></CardHeader><CardContent className="text-xl font-extrabold">{formatEgpFromPiasters(data.teacher_earnings_piasters)}</CardContent></Card>
        </div>
      )}
    </DashboardShell>
  );
}
