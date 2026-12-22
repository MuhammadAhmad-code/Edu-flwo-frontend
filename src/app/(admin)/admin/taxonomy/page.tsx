"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/api-client";
import type { Grade, Subject } from "@/types/api";

export default function AdminTaxonomyPage() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");

  function load() {
    Promise.all([
      apiRequest<Grade[]>("/grades"),
      apiRequest<Subject[]>("/subjects"),
    ]).then(([g, s]) => {
      setGrades(g.data ?? []);
      setSubjects(s.data ?? []);
    });
  }

  useEffect(() => {
    load();
  }, []);

  async function addSubject(e: React.FormEvent) {
    e.preventDefault();
    await apiRequest("/admin/subjects", {
      method: "POST",
      body: JSON.stringify({ name_ar: nameAr, name_en: nameEn }),
    });
    setNameAr("");
    setNameEn("");
    load();
  }

  return (
    <DashboardShell role="admin" title="إدارة الصفوف والمواد">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl">
          <CardHeader><CardTitle>الصفوف الدراسية (7–12)</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {grades.map((g) => (
              <div key={g.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span>{g.name_ar} ({g.name_en})</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await apiRequest(`/admin/grades/${g.id}/toggle`, { method: "PATCH" });
                    load();
                  }}
                >
                  تبديل التفعيل
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader><CardTitle>المواد الدراسية</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={addSubject} className="grid gap-2 sm:grid-cols-3">
              <div><Label>بالعربية</Label><Input value={nameAr} onChange={(e) => setNameAr(e.target.value)} required /></div>
              <div><Label>بالإنجليزية</Label><Input value={nameEn} onChange={(e) => setNameEn(e.target.value)} required /></div>
              <div className="flex items-end"><Button type="submit" className="w-full bg-[#0f4c81]">إضافة</Button></div>
            </form>
            <div className="flex flex-wrap gap-2">
              {subjects.map((s) => (
                <span key={s.id} className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs">
                  {s.name_ar}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
