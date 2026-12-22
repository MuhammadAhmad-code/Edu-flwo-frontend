"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/api-client";

export default function TeacherProfileSettingsPage() {
  const { user, refreshUser } = useAuth();
  const [headline, setHeadline] = useState(user?.teacher_profile?.headline ?? "");
  const [bio, setBio] = useState("");
  const [years, setYears] = useState("5");
  const [msg, setMsg] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest("/teacher/profile", {
      method: "PUT",
      body: JSON.stringify({ headline, bio, years_experience: Number(years) }),
    });
    await refreshUser();
    setMsg(res.message);
  }

  return (
    <DashboardShell role="teacher" title="إعدادات ملف المعلم">
      <Card className="mx-auto max-w-lg rounded-2xl">
        <CardHeader>
          <CardTitle>تحديث الملف العام</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={save} className="space-y-4">
            {msg ? <p className="rounded-lg bg-slate-100 p-2 text-sm">{msg}</p> : null}
            <div className="space-y-1">
              <Label>العنوان التعريفي</Label>
              <Input value={headline} onChange={(e) => setHeadline(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>سنوات الخبرة</Label>
              <Input type="number" min="0" value={years} onChange={(e) => setYears(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>نبذة المعلم</Label>
              <Textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>
            <Button type="submit" className="bg-[#0f4c81]">حفظ التغييرات</Button>
          </form>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
