"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Send } from "lucide-react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiRequest } from "@/lib/api-client";
import { formatEgpFromPiasters } from "@/lib/formatters";
import type { Grade, Subject } from "@/types/api";

interface TeacherCourseRow {
  id: number;
  title: string;
  status: string;
  price_piasters: number;
  lessons_count: number;
  enrollments_count: number;
  grade?: { name_ar: string };
  subject?: { name_ar: string };
}

export default function TeacherCoursesPage() {
  const [courses, setCourses] = useState<TeacherCourseRow[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [title, setTitle] = useState("");
  const [priceEgp, setPriceEgp] = useState("150");
  const [gradeId, setGradeId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [cRes, gRes, sRes] = await Promise.all([
        apiRequest<TeacherCourseRow[]>("/teacher/courses"),
        apiRequest<Grade[]>("/grades"),
        apiRequest<Subject[]>("/subjects"),
      ]);
      setCourses(cRes.data ?? []);
      setGrades(gRes.data ?? []);
      setSubjects(sRes.data ?? []);
      if (gRes.data?.[0] && !gradeId) setGradeId(String(gRes.data[0].id));
      if (sRes.data?.[0] && !subjectId) setSubjectId(String(sRes.data[0].id));
    } finally {
      setLoading(false);
    }
  }, [gradeId, subjectId]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<TeacherCourseRow[]>("/teacher/courses"),
      apiRequest<Grade[]>("/grades"),
      apiRequest<Subject[]>("/subjects"),
    ])
      .then(([cRes, gRes, sRes]) => {
        if (!active) return;
        setCourses(cRes.data ?? []);
        setGrades(gRes.data ?? []);
        setSubjects(sRes.data ?? []);
        if (gRes.data?.[0]) setGradeId((prev) => prev || String(gRes.data[0].id));
        if (sRes.data?.[0]) setSubjectId((prev) => prev || String(sRes.data[0].id));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      const pricePiasters = Math.round(Number(priceEgp) * 100);
      const res = await apiRequest("/teacher/courses", {
        method: "POST",
        body: JSON.stringify({
          title,
          grade_id: Number(gradeId),
          subject_id: Number(subjectId),
          price_piasters: pricePiasters,
          short_description: shortDesc,
        }),
      });
      setMsg(res.message);
      setTitle("");
      setShortDesc("");
      void load();
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : "تعذر إنشاء الكورس.");
    }
  }

  async function submitReview(courseId: number) {
    const res = await apiRequest(`/teacher/courses/${courseId}/submit-review`, { method: "POST" });
    setMsg(res.message);
    void load();
  }

  return (
    <DashboardShell role="teacher" title="إدارة الكورسات">
      <div className="space-y-6">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Plus className="h-5 w-5 text-[#0f4c81]" />
              إنشاء كورس جديد
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createCourse} className="grid gap-4 sm:grid-cols-2">
              {msg ? <p className="sm:col-span-2 rounded-lg bg-slate-100 p-3 text-sm">{msg}</p> : null}
              <div className="space-y-1.5">
                <Label htmlFor="c_title">عنوان الكورس</Label>
                <Input id="c_title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c_price">السعر (بالجنيه المصري)</Label>
                <Input id="c_price" type="number" min="0" value={priceEgp} onChange={(e) => setPriceEgp(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>الصف الدراسي</Label>
                <select
                  value={gradeId}
                  onChange={(e) => setGradeId(e.target.value)}
                  className="h-10 w-full rounded-md border border-slate-200 px-3 text-sm"
                >
                  {grades.map((g) => (
                    <option key={g.id} value={g.id}>{g.name_ar}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>المادة</Label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="h-10 w-full rounded-md border border-slate-200 px-3 text-sm"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name_ar}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>وصف مختصر</Label>
                <Textarea value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} rows={2} />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" className="bg-[#0f4c81]">حفظ الكورس كمسودة</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {loading ? (
          <PageSkeleton cards={3} />
        ) : courses.length === 0 ? (
          <EmptyState title="لم تقم بإنشاء أي كورسات بعد" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <Card key={c.id} className="flex flex-col justify-between p-4">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <Badge variant="outline">{c.status}</Badge>
                    <span className="font-bold text-[#0f4c81]">{formatEgpFromPiasters(c.price_piasters)}</span>
                  </div>
                  <h3 className="font-bold">{c.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {c.grade?.name_ar} • {c.subject?.name_ar} • {c.lessons_count} درس • {c.enrollments_count} مشترك
                  </p>
                </div>
                {c.status === "draft" ? (
                  <Button variant="outline" size="sm" className="mt-4" onClick={() => void submitReview(c.id)}>
                    <Send className="me-1.5 h-3.5 w-3.5" />
                    إرسال للمراجعة
                  </Button>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
