"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, BookOpen, PlayCircle, Sparkles, Ticket, Trophy } from "lucide-react";
import { DashboardShell } from "@/components/layout/app-shells";
import { CourseCard } from "@/components/marketplace/course-card";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/shared/ui-states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import type { CourseListItem } from "@/types/api";

interface StudentDashboardPayload {
  student: { name: string; grade?: { name_ar: string } | null };
  enrolled_courses: Array<{
    id: number;
    course_id: number;
    course: { id: number; title: string; slug: string; grade?: { name_ar: string }; subject?: { name_ar: string } };
  }>;
  continue_learning: {
    lesson_id: number;
    course_id: number;
    last_position_seconds: number;
    lesson?: { id: number; title: string };
    course?: { id: number; title: string; slug: string };
  } | null;
  recent_results: Array<{
    id: number;
    score_obtained: number;
    max_score: number;
    percentage: number;
    passed: boolean;
    exam?: { title: string };
  }>;
  weekly_summary: { completed_lessons_7d: number; active_courses_count: number };
  recommended_courses: CourseListItem[];
  unread_notifications_count: number;
}

export default function StudentDashboardPage() {
  const [data, setData] = useState<StudentDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function load() {
    setLoading(true);
    setError(null);
    apiRequest<StudentDashboardPayload>("/student/dashboard")
      .then((res) => setData(res.data))
      .catch((e) => setError(e instanceof Error ? e.message : "تعذر تحميل لوحة الطالب"))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    let active = true;
    apiRequest<StudentDashboardPayload>("/student/dashboard")
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "تعذر تحميل لوحة الطالب");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardShell role="student" title="لوحة الطالب">
      {loading ? (
        <PageSkeleton cards={4} />
      ) : error || !data ? (
        <ErrorState message={error ?? "تعذر تحميل البيانات"} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-bl from-[#0f4c81] to-[#123d66] p-6 text-white">
            <div>
              <h2 className="text-2xl font-extrabold">أهلاً بك، {data.student.name}</h2>
              <p className="mt-1 text-sm text-sky-100">
                الصف الدراسي: {data.student.grade?.name_ar ?? "غير محدد"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/student/redeem">
                <Button className="bg-amber-500 text-slate-950 hover:bg-amber-400">
                  <Ticket className="me-2 h-4 w-4" />
                  تفعيل كود كورس
                </Button>
              </Link>
              <Link href="/student/notifications">
                <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
                  <Bell className="me-2 h-4 w-4" />
                  الإشعارات ({data.unread_notifications_count})
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-500">الكورسات النشطة</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-extrabold text-[#0f4c81]">
                {data.weekly_summary.active_courses_count}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-500">دروس مكتملة (آخر 7 أيام)</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-extrabold text-emerald-600">
                {data.weekly_summary.completed_lessons_7d}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-500">متابعة التعلم</CardTitle>
              </CardHeader>
              <CardContent>
                {data.continue_learning ? (
                  <Link
                    href={`/student/learn/${data.continue_learning.course_id}?lesson=${data.continue_learning.lesson_id}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#0f4c81] hover:underline"
                  >
                    <PlayCircle className="h-4 w-4" />
                    {data.continue_learning.lesson?.title ?? "استكمل الدرس الأخير"}
                  </Link>
                ) : (
                  <span className="text-sm text-slate-500">ابدأ أول درس لك اليوم</span>
                )}
              </CardContent>
            </Card>
          </div>

          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <BookOpen className="h-5 w-5 text-[#0f4c81]" />
              كورساتي المشترك بها
            </h3>
            {data.enrolled_courses.length === 0 ? (
              <EmptyState
                title="لم تشترك في أي كورس بعد"
                description="تصفح السوق أو استخدم كود تفعيل للوصول إلى الدروس."
                action={
                  <Link href="/courses">
                    <Button className="bg-[#0f4c81]">تصفح الكورسات</Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.enrolled_courses.map((enr) => (
                  <Card key={enr.id} className="flex flex-col justify-between rounded-2xl">
                    <CardHeader>
                      <CardTitle className="text-base">{enr.course?.title}</CardTitle>
                      <p className="text-xs text-slate-500">
                        {enr.course?.grade?.name_ar} • {enr.course?.subject?.name_ar}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <Link href={`/student/learn/${enr.course_id}`}>
                        <Button className="w-full bg-[#0f4c81]">فتح المحتوى</Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <Trophy className="h-5 w-5 text-amber-600" />
              أحدث نتائج الامتحانات
            </h3>
            {data.recent_results.length === 0 ? (
              <EmptyState title="لا توجد امتحانات مسلّمة بعد" />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {data.recent_results.map((r) => (
                  <Card key={r.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{r.exam?.title ?? "امتحان"}</span>
                      <span className={`text-sm font-bold ${r.passed ? "text-emerald-600" : "text-red-600"}`}>
                        {r.score_obtained}/{r.max_score} ({r.percentage}%)
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {data.recommended_courses.length > 0 ? (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <Sparkles className="h-5 w-5 text-[#0f4c81]" />
                كورسات مقترحة لصفك الدراسي
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {data.recommended_courses.map((c) => (
                  <CourseCard key={c.id} course={c} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </DashboardShell>
  );
}
