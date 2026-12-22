"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/api-client";

interface CodeRow {
  id: number;
  masked_code: string;
  pepper_version: number;
  batch_name: string | null;
  max_uses: number;
  used_count: number;
  is_active: boolean;
  course?: { title: string };
}

export default function AdminActivationCodesPage() {
  const [codes, setCodes] = useState<CodeRow[]>([]);
  const [courses, setCourses] = useState<Array<{ id: number; title: string }>>([]);
  const [courseId, setCourseId] = useState("");
  const [quantity, setQuantity] = useState("5");
  const [batchName, setBatchName] = useState("");
  const [generatedOnce, setGeneratedOnce] = useState<Array<{ code: string; masked: string }>>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    Promise.all([
      apiRequest<CodeRow[]>("/admin/activation-codes"),
      apiRequest<Array<{ id: number; title: string }>>("/admin/courses"),
    ])
      .then(([cRes, crsRes]) => {
        setCodes(cRes.data ?? []);
        setCourses(crsRes.data ?? []);
        if (crsRes.data?.[0] && !courseId) setCourseId(String(crsRes.data[0].id));
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest<{ codes: Array<{ code: string; masked: string }> }>("/admin/activation-codes", {
      method: "POST",
      body: JSON.stringify({
        course_id: Number(courseId),
        quantity: Number(quantity),
        batch_name: batchName || undefined,
      }),
    });
    setGeneratedOnce(res.data.codes ?? []);
    load();
  }

  return (
    <DashboardShell role="admin" title="إدارة أكواد التفعيل">
      <div className="space-y-6">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>توليد دفعة أكواد تفعيل</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={generate} className="grid gap-3 sm:grid-cols-4">
              <div className="space-y-1 sm:col-span-2">
                <Label>الكورس</Label>
                <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="h-10 w-full rounded-md border border-slate-200 px-3 text-sm">
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label>العدد</Label>
                <Input type="number" min="1" max="100" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>اسم الدفعة</Label>
                <Input value={batchName} onChange={(e) => setBatchName(e.target.value)} placeholder="اختياري" />
              </div>
              <div className="sm:col-span-4">
                <Button type="submit" className="bg-[#0f4c81]">توليد الأكواد</Button>
              </div>
            </form>

            {generatedOnce.length > 0 ? (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm">
                <p className="mb-2 font-bold text-amber-900">
                  احفظ هذه الأكواد الآن — تُعرض لمرة واحدة فقط ولا يتم حفظ النص الصريح في قاعدة البيانات:
                </p>
                <ul className="grid gap-1 font-mono text-xs sm:grid-cols-2" dir="ltr">
                  {generatedOnce.map((g) => (
                    <li key={g.code}>{g.code}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {loading ? (
          <PageSkeleton cards={2} />
        ) : codes.length === 0 ? (
          <EmptyState title="لا توجد أكواد تفعيل مولدة بعد" />
        ) : (
          <div className="space-y-2">
            {codes.map((c) => (
              <Card key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div>
                  <p className="font-mono font-bold" dir="ltr">{c.masked_code}</p>
                  <p className="text-xs text-slate-500">
                    {c.course?.title} • الاستخدام: {c.used_count}/{c.max_uses} • Pepper v{c.pepper_version}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={c.is_active ? "default" : "secondary"}>
                    {c.is_active ? "نشط" : "معطل"}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await apiRequest(`/admin/activation-codes/${c.id}/toggle`, { method: "PATCH" });
                      load();
                    }}
                  >
                    تبديل الحالة
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
