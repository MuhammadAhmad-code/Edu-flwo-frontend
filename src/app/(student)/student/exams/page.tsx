"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { formatArabicDate } from "@/lib/formatters";

interface AttemptHistory {
  id: number;
  attempt_number: number;
  status: string;
  score_obtained: number;
  max_score: number;
  percentage: number;
  passed: boolean;
  submitted_at: string | null;
  exam?: { title: string };
}

export default function StudentExamsPage() {
  const [attempts, setAttempts] = useState<AttemptHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<AttemptHistory[]>("/student/exam-history")
      .then((res) => setAttempts(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="student" title="سجل الامتحانات">
      {loading ? (
        <PageSkeleton cards={2} />
      ) : attempts.length === 0 ? (
        <EmptyState title="لا توجد محاولات امتحانات مسجلة بعد" />
      ) : (
        <div className="space-y-3">
          {attempts.map((a) => (
            <Card key={a.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-bold">{a.exam?.title ?? "امتحان"}</p>
                <p className="text-xs text-slate-500">
                  المحاولة رقم {a.attempt_number} • {formatArabicDate(a.submitted_at)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-[#0f4c81]">
                  {a.score_obtained}/{a.max_score} ({a.percentage}%)
                </span>
                <Badge variant={a.passed ? "default" : "destructive"}>
                  {a.passed ? "ناجح" : "غير مجتاز"}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
