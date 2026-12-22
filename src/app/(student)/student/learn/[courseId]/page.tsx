"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { BookmarkPlus, CheckCircle, ChevronLeft, ChevronRight, FileText, Play } from "lucide-react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/shared/ui-states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest, getPrivateEndpointUrl } from "@/lib/api-client";

interface LessonItem {
  id: number;
  title: string;
  description?: string | null;
  lesson_type: string;
  duration_seconds: number;
  attachments?: Array<{ id: number; title: string; is_downloadable: boolean }>;
}

interface EnrollmentRow {
  course_id: number;
  course: {
    id: number;
    title: string;
    slug: string;
  };
}

export default function CourseLearningPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [courseTitle, setCourseTitle] = useState("محتوى الكورس");
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [playback, setPlayback] = useState<{
    provider: string;
    status: string;
    watermark?: { label: string; timestamp: string };
  } | null>(null);
  const [lessonDetail, setLessonDetail] = useState<LessonItem | null>(null);
  const [bookmarks, setBookmarks] = useState<Array<{ id: number; timestamp_seconds: number; note: string | null }>>([]);
  const [bookmarkNote, setBookmarkNote] = useState("");
  const [speed, setSpeed] = useState("1");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOutline = useCallback(async () => {
    const enrRes = await apiRequest<EnrollmentRow[]>("/student/enrollments");
    const match = (enrRes.data ?? []).find((e) => String(e.course_id) === String(courseId));
    if (!match) {
      throw new Error("أنت غير مشترك في هذا الكورس.");
    }
    const detail = await apiRequest<{ sections: Array<{ lessons: LessonItem[] }> }>(
      `/courses/${match.course.slug}`
    );
    return {
      title: match.course.title,
      lessons: detail.data.sections.flatMap((s) => s.lessons),
    };
  }, [courseId]);

  const loadCourseOutline = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchOutline();
      setCourseTitle(res.title);
      setLessons(res.lessons);
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر تحميل الدروس");
    } finally {
      setLoading(false);
    }
  }, [fetchOutline]);

  useEffect(() => {
    let active = true;
    fetchOutline()
      .then((res) => {
        if (active) {
          setCourseTitle(res.title);
          setLessons(res.lessons);
          setError(null);
        }
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "تعذر تحميل الدروس");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchOutline]);

  const activeLesson = useMemo(() => lessons[activeIndex] ?? null, [lessons, activeIndex]);

  useEffect(() => {
    if (!activeLesson) return;
    apiRequest<{
      lesson: LessonItem;
      bookmarks: Array<{ id: number; timestamp_seconds: number; note: string | null }>;
    }>(`/courses/${courseId}/lessons/${activeLesson.id}`)
      .then((res) => {
        setLessonDetail(res.data.lesson);
        setBookmarks(res.data.bookmarks ?? []);
      })
      .catch(() => undefined);

    apiRequest<{
      provider: string;
      status: string;
      watermark?: { label: string; timestamp: string };
    }>(`/lessons/${activeLesson.id}/playback-token`, { method: "POST" })
      .then((res) => setPlayback(res.data))
      .catch(() => setPlayback(null));
  }, [activeLesson, courseId]);

  async function markCompleted() {
    if (!activeLesson) return;
    await apiRequest(`/lessons/${activeLesson.id}/progress`, {
      method: "PUT",
      body: JSON.stringify({
        watched_seconds: activeLesson.duration_seconds || 60,
        last_position_seconds: activeLesson.duration_seconds || 60,
        is_completed: true,
      }),
    });
  }

  async function addBookmark(e: React.FormEvent) {
    e.preventDefault();
    if (!activeLesson || !bookmarkNote.trim()) return;
    const res = await apiRequest<{ id: number; timestamp_seconds: number; note: string | null }>(
      `/lessons/${activeLesson.id}/bookmarks`,
      {
        method: "POST",
        body: JSON.stringify({ timestamp_seconds: 60, note: bookmarkNote.trim() }),
      }
    );
    setBookmarks([...bookmarks, res.data]);
    setBookmarkNote("");
  }

  return (
    <DashboardShell role="student" title={courseTitle}>
      {loading ? (
        <PageSkeleton cards={2} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadCourseOutline()} />
      ) : lessons.length === 0 ? (
        <EmptyState title="لا توجد دروس منشورة في هذا الكورس بعد" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white">
              <div className="flex aspect-video flex-col items-center justify-center rounded-xl border border-slate-700 bg-slate-950/70 p-4 text-center">
                <Play className="mb-3 h-12 w-12 text-amber-400" />
                <p className="text-lg font-bold">{activeLesson?.title}</p>
                <p className="mt-1 text-xs text-slate-300">
                  مشغل تجريبي آمن (مزود الفيديو الخارجي بانتظار الاعتماد — {playback?.status ?? "mock"})
                </p>
              </div>
              {playback?.watermark ? (
                <div className="pointer-events-none mt-2 flex items-center justify-between text-[11px] text-amber-300/80">
                  <span>علامة مائية: {playback.watermark.label}</span>
                  <span>السرعة: {speed}x</span>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={activeIndex <= 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                >
                  <ChevronRight className="me-1 h-4 w-4" />
                  الدرس السابق
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={activeIndex >= lessons.length - 1}
                  onClick={() => setActiveIndex((i) => Math.min(lessons.length - 1, i + 1))}
                >
                  الدرس التالي
                  <ChevronLeft className="ms-1 h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="سرعة التشغيل"
                  value={speed}
                  onChange={(e) => setSpeed(e.target.value)}
                  className="h-9 rounded-md border border-slate-200 px-2 text-xs"
                >
                  <option value="1">1x</option>
                  <option value="1.25">1.25x</option>
                  <option value="1.5">1.5x</option>
                  <option value="2">2x</option>
                </select>
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => void markCompleted()}>
                  <CheckCircle className="me-1.5 h-4 w-4" />
                  تعليم كمكتمل
                </Button>
              </div>
            </div>

            {lessonDetail?.attachments && lessonDetail.attachments.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">المرفقات التعليمية (PDF)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {lessonDetail.attachments.map((att) => (
                    <a
                      key={att.id}
                      href={getPrivateEndpointUrl(`/lessons/${lessonDetail.id}/attachments/${att.id}/url`)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm hover:bg-slate-50"
                    >
                      <span className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-[#0f4c81]" />
                        {att.title}
                      </span>
                      <span className="text-xs font-semibold text-[#0f4c81]">فتح</span>
                    </a>
                  ))}
                </CardContent>
              </Card>
            ) : null}

            <Card>
              <CardHeader>
                <CardTitle className="text-base">ملاحظاتي على الدرس</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <form onSubmit={addBookmark} className="flex gap-2">
                  <Input
                    value={bookmarkNote}
                    onChange={(e) => setBookmarkNote(e.target.value)}
                    placeholder="اكتب ملاحظة سريعة..."
                  />
                  <Button type="submit" size="sm">
                    <BookmarkPlus className="me-1 h-4 w-4" />
                    حفظ
                  </Button>
                </form>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {bookmarks.map((b) => (
                    <li key={b.id} className="rounded-lg bg-slate-50 px-3 py-2">
                      {b.note}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base">قائمة الدروس</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {lessons.map((l, idx) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-start text-sm ${
                    idx === activeIndex ? "bg-[#0f4c81] font-bold text-white" : "bg-slate-50 hover:bg-slate-100"
                  }`}
                >
                  <span>{l.title}</span>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
