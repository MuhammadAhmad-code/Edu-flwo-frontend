"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, GraduationCap, ShieldCheck, Sparkles } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/layout/app-shells";
import { CourseCard } from "@/components/marketplace/course-card";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api-client";
import type { CourseListItem, Grade } from "@/types/api";

export default function HomePage() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<Grade[]>("/grades").catch(() => ({ data: [] as Grade[] })),
      apiRequest<CourseListItem[]>("/courses").catch(() => ({ data: [] as CourseListItem[] })),
    ])
      .then(([gRes, cRes]) => {
        setGrades(gRes.data ?? []);
        setCourses((cRes.data ?? []).slice(0, 4));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="flex-1">
        <section className="border-b border-slate-200 bg-gradient-to-bl from-[#0f4c81] via-[#134e84] to-[#0b2f52] py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-3xl space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                منصة تعليمية مصرية للصفوف من الأول الإعدادي للثالث الثانوي
              </span>
              <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
                تعلّم مع نخبة المعلمين في مصر بوضوح وتنظيم
              </h1>
              <p className="text-base leading-relaxed text-slate-100 sm:text-lg">
                تصفح الكورسات حسب الصف والمادة، تابع دروسك خطوة بخطوة، اختبر مستواك بامتحانات تفاعلية، واشترك بكل كورس على حدة بدون أي اشتراكات شهرية إلزامية.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/courses">
                  <Button size="lg" className="bg-amber-500 font-bold text-slate-950 hover:bg-amber-400">
                    تصفح الكورسات
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20">
                    سجّل مجاناً كطالب
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">الصفوف الدراسية</h2>
            <Link href="/courses" className="text-sm font-medium text-[#0f4c81] hover:underline">
              عرض الكل
            </Link>
          </div>
          {loading ? (
            <PageSkeleton cards={3} />
          ) : grades.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
              {grades.map((grade) => (
                <Link
                  key={grade.id}
                  href={`/courses?grade_id=${grade.id}`}
                  className="flex flex-col items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#0f4c81] hover:shadow-sm"
                >
                  <GraduationCap className="h-5 w-5 text-[#0f4c81]" />
                  <span className="font-bold text-slate-900">{grade.name_ar}</span>
                  <span className="text-xs text-slate-500">
                    {grade.stage === "preparatory" ? "المرحلة الإعدادية" : "المرحلة الثانوية"}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="تعذر تحميل الصفوف الدراسية"
              description="تأكد من تشغيل خادم Laravel وتنفيذ بذور البيانات."
            />
          )}
        </section>

        <section className="border-y border-slate-200 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">أحدث الكورسات المعتمدة</h2>
              <Link href="/courses" className="text-sm font-medium text-[#0f4c81] hover:underline">
                استكشف السوق
              </Link>
            </div>
            {loading ? (
              <PageSkeleton cards={4} />
            ) : courses.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {courses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="لا توجد كورسات منشورة بعد"
                description="سيظهر هنا أحدث الكورسات المعتمدة فور نشرها من المعلمين المعتمدين."
                action={
                  <Link href="/apply-teacher">
                    <Button variant="outline">تقدّم كمعلم</Button>
                  </Link>
                }
              />
            )}
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:grid-cols-3 sm:px-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <ShieldCheck className="mb-3 h-7 w-7 text-[#0f4c81]" />
            <h3 className="font-bold text-slate-900">معلمون معتمدون</h3>
            <p className="mt-1 text-sm text-slate-600">
              يخضع كل معلم لمراجعة إدارية قبل إتاحة نشر الكورسات للطلاب.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <BookOpen className="mb-3 h-7 w-7 text-[#0f4c81]" />
            <h3 className="font-bold text-slate-900">دروس ومذكرات منظمة</h3>
            <p className="mt-1 text-sm text-slate-600">
              متابعة دقيقة لتقدمك في الدروس، حفظ مواضع المشاهدة، ومرفقات PDF محمية.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <CheckCircle2 className="mb-3 h-7 w-7 text-[#0f4c81]" />
            <h3 className="font-bold text-slate-900">شراء مرن لكل كورس</h3>
            <p className="mt-1 text-sm text-slate-600">
              تصفح مجاني واشترك في الكورس الذي تحتاجه عبر أكواد التفعيل أو بوابات الدفع المعتمدة.
            </p>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
