"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2 } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/layout/app-shells";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import type { TeacherListItem } from "@/types/api";

export default function TeachersDirectoryPage() {
  const [teachers, setTeachers] = useState<TeacherListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<TeacherListItem[]>("/teachers")
      .then((res) => setTeachers(res.data ?? []))
      .catch((e) => setError(e instanceof Error ? e.message : "تعذر تحميل المعلمين"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <h1 className="mb-2 text-2xl font-extrabold text-slate-900">المعلمون المعتمدون</h1>
        <p className="mb-6 text-sm text-slate-600">تعرّف على المعلمين المعتمدين على منصة إديوفلو.</p>

        {loading ? (
          <PageSkeleton cards={4} />
        ) : error ? (
          <ErrorState message={error} />
        ) : teachers.length === 0 ? (
          <EmptyState title="لا يوجد معلمون معتمدون حالياً" />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {teachers.map((t) => (
              <Card key={t.user_id} className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-lg">
                    <Link href={`/teachers/${t.slug}`} className="hover:text-[#0f4c81]">
                      {t.name}
                    </Link>
                    {t.is_verified ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : null}
                  </CardTitle>
                  {t.headline ? <p className="text-xs text-slate-500">{t.headline}</p> : null}
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-slate-600">
                  {t.bio ? <p className="line-clamp-3">{t.bio}</p> : null}
                  <div className="flex flex-wrap gap-1.5">
                    {t.subjects.map((s) => (
                      <Badge key={s.id} variant="secondary">
                        {s.name_ar}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Award className="h-4 w-4 text-[#0f4c81]" />
                    <span>خبرة {t.years_experience} سنوات</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
