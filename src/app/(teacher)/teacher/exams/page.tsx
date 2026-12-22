"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { EmptyState, PageSkeleton } from "@/components/shared/ui-states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/api-client";
import type { Grade, Subject } from "@/types/api";

interface QuestionRow {
  id: number;
  question_text: string;
  difficulty: string;
}

export default function TeacherExamsPage() {
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [questionText, setQuestionText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [correct, setCorrect] = useState("a");
  const [gradeId, setGradeId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  function load() {
    Promise.all([
      apiRequest<QuestionRow[]>("/teacher/question-bank"),
      apiRequest<Grade[]>("/grades"),
      apiRequest<Subject[]>("/subjects"),
    ])
      .then(([q, g, s]) => {
        setQuestions(q.data ?? []);
        setGrades(g.data ?? []);
        setSubjects(s.data ?? []);
        if (g.data?.[0]) setGradeId(String(g.data[0].id));
        if (s.data?.[0]) setSubjectId(String(s.data[0].id));
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function addQuestion(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest("/teacher/question-bank", {
      method: "POST",
      body: JSON.stringify({
        grade_id: Number(gradeId),
        subject_id: Number(subjectId),
        question_text: questionText,
        options_json: [
          { id: "a", text: optA },
          { id: "b", text: optB },
        ],
        correct_option_id: correct,
      }),
    });
    setMsg(res.message);
    setQuestionText("");
    setOptA("");
    setOptB("");
    load();
  }

  return (
    <DashboardShell role="teacher" title="بنك الأسئلة والامتحانات">
      <div className="space-y-6">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>إضافة سؤال لبنك الأسئلة</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={addQuestion} className="grid gap-3 sm:grid-cols-2">
              {msg ? <p className="sm:col-span-2 rounded-lg bg-slate-100 p-2 text-sm">{msg}</p> : null}
              <div className="space-y-1 sm:col-span-2">
                <Label>نص السؤال</Label>
                <Input value={questionText} onChange={(e) => setQuestionText(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label>الاختيار أ</Label>
                <Input value={optA} onChange={(e) => setOptA(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label>الاختيار ب</Label>
                <Input value={optB} onChange={(e) => setOptB(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label>الإجابة الصحيحة</Label>
                <select value={correct} onChange={(e) => setCorrect(e.target.value)} className="h-10 w-full rounded-md border border-slate-200 px-3 text-sm">
                  <option value="a">أ</option>
                  <option value="b">ب</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>الصف / المادة</Label>
                <div className="flex gap-2">
                  <select value={gradeId} onChange={(e) => setGradeId(e.target.value)} className="h-10 flex-1 rounded-md border border-slate-200 px-2 text-sm">
                    {grades.map((g) => <option key={g.id} value={g.id}>{g.name_ar}</option>)}
                  </select>
                  <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="h-10 flex-1 rounded-md border border-slate-200 px-2 text-sm">
                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name_ar}</option>)}
                  </select>
                </div>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" className="bg-[#0f4c81]">إضافة السؤال</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {loading ? (
          <PageSkeleton cards={2} />
        ) : questions.length === 0 ? (
          <EmptyState title="بنك الأسئلة فارغ حالياً" />
        ) : (
          <div className="space-y-2">
            {questions.map((q) => (
              <Card key={q.id} className="p-4">
                <p className="font-medium">{q.question_text}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
