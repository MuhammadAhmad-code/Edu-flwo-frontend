"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PublicFooter, PublicNavbar } from "@/components/layout/app-shells";
import { CourseCard } from "@/components/marketplace/course-card";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api-client";
import type { CourseListItem, TeacherListItem } from "@/types/api";

interface TeacherDetail extends TeacherListItem {
  courses: CourseListItem[];
}

export default function TeacherProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const [teacher, setTeacher] = useState<TeacherDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<TeacherDetail>(`/teachers/${slug}`)
      .then((res) => setTeacher(res.data))
      .catch((e) => setError(e instanceof Error ? e.message : "تعذر تحميل ملف المعلم"))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {loading ? (
          <PageSkeleton cards={2} />
        ) : error || !teacher ? (
          <ErrorState message={error ?? "المعلم غير موجود"} />
        ) : (
          <div className="space-y-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h1 className="text-2xl font-extrabold text-slate-900">{teacher.name}</h1>
              {teacher.headline ? <p className="mt-1 text-sm text-[#0f4c81]">{teacher.headline}</p> : null}
              {teacher.bio ? <p className="mt-3 text-sm leading-relaxed text-slate-700">{teacher.bio}</p> : null}
              <div className="mt-4 flex flex-wrap gap-2">
                {teacher.grades.map((g) => (
                  <Badge key={g.id} variant="outline">
                    {g.name_ar}
                  </Badge>
                ))}
                {teacher.subjects.map((s) => (
                  <Badge key={s.id} variant="secondary">
                    {s.name_ar}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-4 text-xl font-bold text-slate-900">كورسات المعلم</h2>
              {teacher.courses.length === 0 ? (
                <EmptyState title="لا توجد كورسات منشورة لهذا المعلم حالياً" />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {teacher.courses.map((c) => (
                    <CourseCard key={c.id} course={c} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
