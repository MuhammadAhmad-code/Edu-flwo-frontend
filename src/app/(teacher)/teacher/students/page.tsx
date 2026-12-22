"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { formatArabicDate } from "@/lib/formatters";

interface StudentEnrollmentItem {
  enrollment_id: number;
  student_name: string;
  course_title: string;
  status: string;
  granted_at: string;
}

export default function TeacherStudentsPage() {
  const [rows, setRows] = useState<StudentEnrollmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<StudentEnrollmentItem[]>("/teacher/students")
      .then((res) => setRows(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="teacher" title="الطلاب المشتركون">
      {loading ? (
        <PageSkeleton cards={2} />
      ) : rows.length === 0 ? (
        <EmptyState title="لا يوجد طلاب مشتركون في كورساتك بعد" />
      ) : (
        <div className="space-y-2">
          {rows.map((r) => (
            <Card key={r.enrollment_id} className="flex items-center justify-between p-4 text-sm">
              <div>
                <p className="font-bold">{r.student_name}</p>
                <p className="text-xs text-slate-500">{r.course_title}</p>
              </div>
              <span className="text-xs text-slate-500">{formatArabicDate(r.granted_at)}</span>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
