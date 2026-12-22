"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/layout/app-shells";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";

interface QuotaPayload {
  provider_configured: boolean;
  provider_status: string;
  daily_request_limit: number | null;
  used_requests_today: number;
}

export default function StudentAiAssistantPage() {
  const [quota, setQuota] = useState<QuotaPayload | null>(null);
  const [prompt, setPrompt] = useState("");
  const [replyNotice, setReplyNotice] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<QuotaPayload>("/ai/quota")
      .then((res) => setQuota(res.data))
      .catch(() => undefined);
  }, []);

  async function sendQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setReplyNotice(null);
    try {
      const conv = await apiRequest<{ id: number }>("/ai/conversations", {
        method: "POST",
        body: JSON.stringify({ title: prompt.slice(0, 80) }),
      });
      await apiRequest(`/ai/conversations/${conv.data.id}/messages`, {
        method: "POST",
        body: JSON.stringify({ content: prompt }),
      });
    } catch (err) {
      setReplyNotice(err instanceof ApiError ? err.message : "المساعد الذكي قيد التهيئة.");
    }
  }

  return (
    <DashboardShell role="student" title="المساعد التعليمي الذكي">
      <Card className="mx-auto max-w-2xl rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#0f4c81]" />
            المساعد التعليمي
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
            حالة المزود: {quota?.provider_configured ? "مفعّل" : "بانتظار اعتماد مزود الذكاء الاصطناعي وحدود الاستخدام"}.
          </div>
          <form onSubmit={sendQuestion} className="flex gap-2">
            <Input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="اسأل عن مفهوم دراسي أو شرح مبسط..."
            />
            <Button type="submit" className="bg-[#0f4c81]">إرسال</Button>
          </form>
          {replyNotice ? (
            <p className="rounded-xl bg-slate-100 p-3 text-sm text-slate-700">{replyNotice}</p>
          ) : null}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
