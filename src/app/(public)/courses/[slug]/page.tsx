"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { BookOpen, Heart, Lock, PlayCircle, Ticket, UserCheck } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/layout/app-shells";
import { ErrorState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { ApiError, apiRequest } from "@/lib/api-client";
import { formatDurationArabic, formatEgpFromPiasters } from "@/lib/formatters";
import type { CourseDetail } from "@/types/api";

export default function CourseDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const router = useRouter();
  const { user } = useAuth();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<CourseDetail>(`/courses/${slug}`);
      setCourse(res.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر تحميل تفاصيل الكورس");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    let active = true;
    apiRequest<CourseDetail>(`/courses/${slug}`)
      .then((res) => {
        if (active) {
          setCourse(res.data);
          setError(null);
        }
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "تعذر تحميل تفاصيل الكورس");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  async function handleOrder() {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!course) return;
    setSubmittingOrder(true);
    setActionMessage(null);
    try {
      const res = await apiRequest<{ gateway_configured: boolean; checkout: { message: string } }>("/orders", {
        method: "POST",
        body: JSON.stringify({ course_id: course.id }),
      });
      setActionMessage(res.data.checkout?.message ?? res.message);
    } catch (e) {
      setActionMessage(e instanceof ApiError ? e.message : "تعذر إنشاء طلب الشراء.");
    } finally {
      setSubmittingOrder(false);
    }
  }

  async function toggleFavorite() {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!course) return;
    const method = course.is_favorite ? "DELETE" : "POST";
    await apiRequest(`/student/favorites/${course.id}`, { method });
    setCourse({ ...course, is_favorite: !course.is_favorite });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {loading ? (
          <PageSkeleton cards={2} />
        ) : error || !course ? (
          <ErrorState message={error ?? "الكورس غير موجود"} onRetry={() => void loadCourse()} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="mb-3 flex flex-wrap gap-2">
                  {course.grade ? <Badge variant="secondary">{course.grade.name_ar}</Badge> : null}
                  {course.subject ? <Badge variant="outline">{course.subject.name_ar}</Badge> : null}
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{course.title}</h1>
                {course.short_description ? (
                  <p className="mt-2 text-base text-slate-600">{course.short_description}</p>
                ) : null}
                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                  <span>
                    المعلم:{" "}
                    {course.teacher?.slug ? (
                      <Link href={`/teachers/${course.teacher.slug}`} className="font-semibold text-[#0f4c81] hover:underline">
                        {course.teacher.name}
                      </Link>
                    ) : (
                      course.teacher?.name
                    )}
                  </span>
                  <span>عدد الدروس: {course.lessons_count}</span>
                </div>
              </div>

              {course.description ? (
                <Card>
                  <CardHeader>
                    <CardTitle>وصف الكورس</CardTitle>
                  </CardHeader>
                  <CardContent className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {course.description}
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-[#0f4c81]" />
                    منهج الكورس
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {course.sections.length === 0 ? (
                    <p className="text-sm text-slate-500">لم تتم إضافة أقسام بعد.</p>
                  ) : (
                    course.sections.map((section) => (
                      <div key={section.id} className="rounded-xl border border-slate-200 p-4">
                        <h3 className="mb-3 font-bold text-slate-900">{section.title}</h3>
                        <ul className="space-y-2">
                          {section.lessons.map((lesson) => (
                            <li
                              key={lesson.id}
                              className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
                            >
                              <span className="flex items-center gap-2">
                                {course.is_enrolled || lesson.is_free_preview ? (
                                  <PlayCircle className="h-4 w-4 text-[#0f4c81]" />
                                ) : (
                                  <Lock className="h-4 w-4 text-slate-400" />
                                )}
                                <span>{lesson.title}</span>
                                {lesson.is_free_preview ? (
                                  <Badge variant="outline" className="text-[11px]">
                                    معاينة مجانية
                                  </Badge>
                                ) : null}
                              </span>
                              <span className="text-xs text-slate-500">
                                {formatDurationArabic(lesson.duration_seconds)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              <Card className="sticky top-20">
                <CardHeader>
                  <CardTitle className="text-2xl font-extrabold text-[#0f4c81]">
                    {formatEgpFromPiasters(course.price_piasters)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {course.is_enrolled ? (
                    <Link href={`/student/learn/${course.id}`} className="block">
                      <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                        <UserCheck className="me-2 h-4 w-4" />
                        دخول إلى الكورس
                      </Button>
                    </Link>
                  ) : (
                    <>
                      <Button
                        className="w-full bg-[#0f4c81] hover:bg-[#0c3c66]"
                        onClick={() => void handleOrder()}
                        disabled={submittingOrder}
                      >
                        {submittingOrder ? "جاري إنشاء الطلب..." : "إنشاء طلب شراء"}
                      </Button>
                      <Link href="/student/redeem" className="block">
                        <Button variant="outline" className="w-full">
                          <Ticket className="me-2 h-4 w-4" />
                          لديك كود تفعيل؟ فعّل الآن
                        </Button>
                      </Link>
                    </>
                  )}
                  <Button variant="ghost" className="w-full" onClick={() => void toggleFavorite()}>
                    <Heart className={`me-2 h-4 w-4 ${course.is_favorite ? "fill-red-500 text-red-500" : ""}`} />
                    {course.is_favorite ? "إزالة من المفضلة" : "حفظ في المفضلة"}
                  </Button>
                  {actionMessage ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                      {actionMessage}
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
