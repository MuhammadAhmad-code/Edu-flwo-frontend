"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PublicFooter, PublicNavbar } from "@/components/layout/app-shells";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { Grade, Subject } from "@/types/api";

export default function ApplyTeacherPage() {
  const { user } = useAuth();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedGrades, setSelectedGrades] = useState<number[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<number[]>([]);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [sampleVideoUrl, setSampleVideoUrl] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest<Grade[]>("/grades").catch(() => ({ data: [] as Grade[] })),
      apiRequest<Subject[]>("/subjects").catch(() => ({ data: [] as Subject[] })),
    ]).then(([g, s]) => {
      setGrades(g.data ?? []);
      setSubjects(s.data ?? []);
    });
  }, []);

  function toggleId(list: number[], id: number, setter: (v: number[]) => void) {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("full_name", fullName);
      formData.append("phone", phone);
      formData.append("email", email);
      formData.append("bio", bio);
      selectedGrades.forEach((id) => formData.append("grade_ids[]", String(id)));
      selectedSubjects.forEach((id) => formData.append("subject_ids[]", String(id)));
      if (sampleVideoUrl.trim()) formData.append("sample_video_url", sampleVideoUrl.trim());
      if (cvFile) formData.append("cv_file", cvFile);

      const res = await apiRequest("/teacher-applications", {
        method: "POST",
        body: formData,
        isMultipart: true,
      });
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "تعذر إرسال الطلب.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">التقديم للانضمام كمعلم في إديوفلو</CardTitle>
            <p className="text-sm text-slate-600">
              يخضع كل طلب لمراجعة الإدارة قبل تفعيل لوحة المعلم ونشر الكورسات.
            </p>
          </CardHeader>
          <CardContent>
            {!user ? (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
                <p className="text-sm">يرجى تسجيل الدخول أو إنشاء حساب أولاً لتقديم طلب المعلم.</p>
                <Link href="/login">
                  <Button className="bg-[#0f4c81]">تسجيل الدخول</Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-5">
                {message ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                    {message}
                  </div>
                ) : null}
                {error ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </div>
                ) : null}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="full_name">الاسم الكامل</Label>
                    <Input id="full_name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">رقم الهاتف</Label>
                    <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="01012345678" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>الصفوف الدراسية</Label>
                  <div className="flex flex-wrap gap-2">
                    {grades.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleId(selectedGrades, g.id, setSelectedGrades)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                          selectedGrades.includes(g.id)
                            ? "border-[#0f4c81] bg-[#0f4c81] text-white"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {g.name_ar}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>المواد الدراسية</Label>
                  <div className="flex flex-wrap gap-2">
                    {subjects.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleId(selectedSubjects, s.id, setSelectedSubjects)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                          selectedSubjects.includes(s.id)
                            ? "border-[#0f4c81] bg-[#0f4c81] text-white"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {s.name_ar}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="bio">نبذة عن الخبرة التعليمية</Label>
                  <Textarea id="bio" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} required />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cv_file">السيرة الذاتية (PDF بحد أقصى 5 ميجابايت، محفظة خاصة)</Label>
                    <Input
                      id="cv_file"
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sample_video_url">رابط فيديو تعريفي (HTTPS اختياري)</Label>
                    <Input
                      id="sample_video_url"
                      type="url"
                      value={sampleVideoUrl}
                      onChange={(e) => setSampleVideoUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full bg-[#0f4c81]" disabled={submitting}>
                  {submitting ? "جاري الإرسال..." : "إرسال الطلب للمراجعة"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
}
