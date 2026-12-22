"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { formatEgpFromPiasters } from "@/lib/formatters";

interface CourseModRow {
  id: number;
  title: string;
  status: string;
  price_piasters: number;
  teacher?: { user?: { name: string } };
  grade?: { name_ar: string };
}

export default function AdminCoursesModerationPage() {
  const [courses, setCourses] = useState<CourseModRow[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    apiRequest<CourseModRow[]>("/admin/courses")
      .then((res) => setCourses(res.data ?? []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardShell role="admin" title="مراجعة واعتماد الكورسات">
      {loading ? (
        <PageSkeleton cards={2} />
      ) : courses.length === 0 ? (
        <EmptyState title="لا توجد كورسات" />
      ) : (
        <div className="space-y-3">
          {courses.map((c) => (
            <Card key={c.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-bold">{c.title}</p>
                <p className="text-xs text-slate-500">
                  {c.teacher?.user?.name} • {c.grade?.name_ar} • {formatEgpFromPiasters(c.price_piasters)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{c.status}</Badge>
                {c.status !== "published" ? (
                  <Button
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700"
                    onClick={async () => {
                      await apiRequest(`/admin/courses/${c.id}/approve`, { method: "POST" });
                      load();
                    }}
                  >
                    نشر
                  </Button>
                ) : null}
                {c.status !== "rejected" ? (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={async () => {
                      await apiRequest(`/admin/courses/${c.id}/reject`, {
                        method: "POST",
                        body: JSON.stringify({ reason: "تحتاج المراجعة" }),
                      });
                      load();
                    }}
                  >
                    رفض
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
