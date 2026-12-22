import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
      <div className="mb-4 rounded-2xl bg-amber-100 p-4 text-amber-800">
        <WifiOff className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">لا يوجد اتصال بالإنترنت</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        يرجى التحقق من اتصالك بالشبكة للوصول إلى الدروس والاختبارات والبيانات الخاصة بك في منصة إديوفلو.
      </p>
      <Link href="/" className="mt-6">
        <Button className="bg-[#0f4c81]">العودة للرئيسية</Button>
      </Link>
    </main>
  );
}
