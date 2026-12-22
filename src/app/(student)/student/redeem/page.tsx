"use client";

import { useState } from "react";
import { Ticket } from "lucide-react";
import { DashboardShell } from "@/components/layout/app-shells";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiRequest } from "@/lib/api-client";

export default function RedeemActivationCodePage() {
  const [code, setCode] = useState("");
  const [statusMessage, setStatusMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);
    try {
      const res = await apiRequest("/activation-codes/redeem", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      setStatusMessage({ type: "ok", text: res.message });
      setCode("");
    } catch (err) {
      setStatusMessage({
        type: "err",
        text: err instanceof ApiError ? err.message : "تعذر تفعيل الكود.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardShell role="student" title="تفعيل كود الكورس">
      <Card className="mx-auto max-w-lg rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-[#0f4c81]" />
            أدخل كود التفعيل
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            {statusMessage ? (
              <div
                className={`rounded-xl border p-3 text-sm ${
                  statusMessage.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {statusMessage.text}
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="code">كود التفعيل</Label>
              <Input
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="EDF-XXXX-XXXX-XXXX"
                required
                className="text-left font-mono uppercase"
              />
            </div>
            <Button type="submit" className="w-full bg-[#0f4c81]" disabled={submitting}>
              {submitting ? "جاري التحقق من الكود..." : "تفعيل الكورس"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
