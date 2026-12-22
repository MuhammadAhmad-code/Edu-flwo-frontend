"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/layout/app-shells";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { ApiError, apiRequest } from "@/lib/api-client";

export default function StudentSettingsPage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [governorate, setGovernorate] = useState(user?.student_profile?.governorate ?? "");
  const [msg, setMsg] = useState<string | null>(null);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await apiRequest("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({ name, governorate }),
      });
      await refreshUser();
      setMsg(res.message);
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : "تعذر تحديث البيانات.");
    }
  }

  return (
    <DashboardShell role="student" title="إعدادات الحساب">
      <Card className="mx-auto max-w-lg rounded-2xl">
        <CardHeader>
          <CardTitle>البيانات الشخصية</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="space-y-4">
            {msg ? <p className="rounded-lg bg-slate-100 p-3 text-sm">{msg}</p> : null}
            <div className="space-y-1.5">
              <Label htmlFor="s_name">الاسم</Label>
              <Input id="s_name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gov">المحافظة (اختياري)</Label>
              <Input id="gov" value={governorate} onChange={(e) => setGovernorate(e.target.value)} />
            </div>
            <Button type="submit" className="bg-[#0f4c81]">حفظ</Button>
          </form>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
