"use client";

import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/layout/app-shells";
import { CourseCard } from "@/components/marketplace/course-card";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/shared/ui-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import type { CourseListItem, Grade, Subject } from "@/types/api";

export default function CoursesMarketplacePage() {
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [q, setQ] = useState("");
  const [gradeId, setGradeId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [sort, setSort] = useState("latest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (gradeId) params.set("grade_id", gradeId);
    if (subjectId) params.set("subject_id", subjectId);
    if (sort) params.set("sort", sort);
    return apiRequest<CourseListItem[]>(`/courses?${params.toString()}`);
  }, [q, gradeId, subjectId, sort]);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchCourses();
      setCourses(res.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر تحميل الكورسات");
    } finally {
      setLoading(false);
    }
  }, [fetchCourses]);

  useEffect(() => {
    Promise.all([
      apiRequest<Grade[]>("/grades").catch(() => ({ data: [] as Grade[] })),
      apiRequest<Subject[]>("/subjects").catch(() => ({ data: [] as Subject[] })),
    ]).then(([g, s]) => {
      setGrades(g.data ?? []);
      setSubjects(s.data ?? []);
    });
  }, []);

  useEffect(() => {
    let active = true;
    fetchCourses()
      .then((res) => {
        if (active) {
          setCourses(res.data ?? []);
          setError(null);
        }
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "تعذر تحميل الكورسات");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchCourses]);

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-slate-900">سوق الكورسات</h1>
          <p className="mt-1 text-sm text-slate-600">ابحث وصفّي حسب الصف الدراسي والمادة والسعر.</p>
        </div>

        <div className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-3 start-3 h-4 w-4 text-slate-400" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث عن كورس..."
              className="ps-9"
            />
          </div>
          <select
            aria-label="الصف الدراسي"
            value={gradeId}
            onChange={(e) => setGradeId(e.target.value)}
            className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="">كل الصفوف</option>
            {grades.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name_ar}
              </option>
            ))}
          </select>
          <select
            aria-label="المادة"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="">كل المواد</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name_ar}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              aria-label="الترتيب"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-10 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="latest">الأحدث</option>
              <option value="price_asc">الأقل سعراً</option>
              <option value="price_desc">الأعلى سعراً</option>
            </select>
            <Button variant="outline" onClick={() => void loadCourses()}>
              تطبيق
            </Button>
          </div>
        </div>

        {loading ? (
          <PageSkeleton cards={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void loadCourses()} />
        ) : courses.length === 0 ? (
          <EmptyState title="لا توجد كورسات مطابقة للبحث" description="جرّب تغيير الفلاتر أو كلمة البحث." />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
