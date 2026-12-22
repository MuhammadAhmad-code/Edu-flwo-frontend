"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Wallet,
  ClipboardCheck,
  Bell,
  Settings,
  FileCheck2,
  ScrollText,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/types/api";

export function PublicNavbar() {
  const { user, logout, hasRole } = useAuth();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-extrabold text-[#0f4c81]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f4c81] text-white">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-lg">إديوفلو</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm font-medium text-slate-700 md:flex">
            <Link href="/courses" className="hover:text-[#0f4c81]">
              الكورسات
            </Link>
            <Link href="/teachers" className="hover:text-[#0f4c81]">
              المعلمون
            </Link>
            <Link href="/apply-teacher" className="hover:text-[#0f4c81]">
              انضم كمعلم
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              {hasRole("admin") ? (
                <Link href="/admin">
                  <Button variant="outline" size="sm">
                    لوحة الإدارة
                  </Button>
                </Link>
              ) : null}
              {hasRole("teacher") ? (
                <Link href="/teacher">
                  <Button variant="outline" size="sm">
                    لوحة المعلم
                  </Button>
                </Link>
              ) : null}
              <Link href="/student">
                <Button size="sm" className="bg-[#0f4c81] hover:bg-[#0c3c66]">
                  لوحة الطالب
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  await logout();
                  router.push("/");
                }}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  تسجيل الدخول
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="bg-[#0f4c81] hover:bg-[#0c3c66]">
                  إنشاء حساب
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-8 text-sm text-slate-600">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
        <p>© {new Date().getFullYear()} EduFlow — منصة إديوفلو التعليمية للطلاب في مصر</p>
        <div className="flex items-center gap-4">
          <Link href="/courses" className="hover:text-[#0f4c81]">
            تصفح الكورسات
          </Link>
          <Link href="/teachers" className="hover:text-[#0f4c81]">
            المعلمون
          </Link>
          <Link href="/apply-teacher" className="hover:text-[#0f4c81]">
            التقديم كمعلم
          </Link>
        </div>
      </div>
    </footer>
  );
}

const NAV_BY_ROLE: Record<UserRole, { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[]> = {
  student: [
    { href: "/student", label: "الرئيسية", icon: LayoutDashboard },
    { href: "/courses", label: "تصفح الكورسات", icon: BookOpen },
    { href: "/student/redeem", label: "تفعيل كود", icon: Ticket },
    { href: "/student/exams", label: "الامتحانات", icon: ClipboardCheck },
    { href: "/student/orders", label: "المشتريات", icon: Wallet },
    { href: "/student/ai", label: "المساعد الذكي", icon: Sparkles },
    { href: "/student/notifications", label: "الإشعارات", icon: Bell },
    { href: "/student/settings", label: "الإعدادات", icon: Settings },
  ],
  teacher: [
    { href: "/teacher", label: "نظرة عامة", icon: LayoutDashboard },
    { href: "/teacher/courses", label: "كورساتي", icon: BookOpen },
    { href: "/teacher/exams", label: "الامتحانات والأسئلة", icon: ClipboardCheck },
    { href: "/teacher/students", label: "الطلاب", icon: Users },
    { href: "/teacher/earnings", label: "الأرباح", icon: Wallet },
    { href: "/teacher/application", label: "حالة الطلب", icon: FileCheck2 },
    { href: "/teacher/profile", label: "الملف الشخصي", icon: Settings },
  ],
  admin: [
    { href: "/admin", label: "التحليلات", icon: LayoutDashboard },
    { href: "/admin/applications", label: "طلبات المعلمين", icon: FileCheck2 },
    { href: "/admin/courses", label: "مراجعة الكورسات", icon: BookOpen },
    { href: "/admin/codes", label: "أكواد التفعيل", icon: Ticket },
    { href: "/admin/users", label: "المستخدمون", icon: Users },
    { href: "/admin/payments", label: "المدفوعات والعمولات", icon: Wallet },
    { href: "/admin/taxonomy", label: "الصفوف والمواد", icon: GraduationCap },
    { href: "/admin/settings", label: "الإعدادات", icon: Settings },
    { href: "/admin/audit-logs", label: "سجل التدقيق", icon: ScrollText },
  ],
};

export function DashboardShell({
  role,
  title,
  children,
}: {
  role: UserRole;
  title: string;
  children: React.ReactNode;
}) {
  const { user, loading, logout, hasRole } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const links = NAV_BY_ROLE[role];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
        <ShieldCheck className="h-10 w-10 text-[#0f4c81]" />
        <h1 className="text-xl font-bold">يرجى تسجيل الدخول للمتابعة</h1>
        <Link href="/login">
          <Button className="bg-[#0f4c81]">تسجيل الدخول</Button>
        </Link>
      </div>
    );
  }

  if (role !== "student" && !hasRole(role)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
        <ShieldCheck className="h-10 w-10 text-red-600" />
        <h1 className="text-xl font-bold">غير مصرح بالوصول إلى هذه اللوحة</h1>
        <p className="text-sm text-slate-600">حسابك الحالي لا يملك صلاحية الوصول إلى هذه الصفحة.</p>
        <Link href="/">
          <Button variant="outline">العودة للرئيسية</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 pb-16 lg:pb-0">
      <aside className="hidden w-64 shrink-0 border-e border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-5 font-extrabold text-[#0f4c81]">
          <GraduationCap className="h-6 w-6" />
          <span>إديوفلو</span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {links.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#0f4c81] text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-200 p-3 space-y-2">
          <div className="px-2 text-xs text-slate-500">
            <p className="font-semibold text-slate-800">{user.name}</p>
            <p>{user.email ?? user.phone}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
          >
            <LogOut className="me-2 h-4 w-4" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <h1 className="text-lg font-bold text-slate-900">{title}</h1>
          <div className="flex items-center gap-2 text-xs">
            <Link href="/courses" className="text-[#0f4c81] hover:underline">
              سوق الكورسات
            </Link>
            {hasRole("student") && role !== "student" ? (
              <Link href="/student" className="rounded-lg bg-slate-100 px-2.5 py-1 hover:bg-slate-200">
                الطالب
              </Link>
            ) : null}
            {hasRole("teacher") && role !== "teacher" ? (
              <Link href="/teacher" className="rounded-lg bg-slate-100 px-2.5 py-1 hover:bg-slate-200">
                المعلم
              </Link>
            ) : null}
            {hasRole("admin") && role !== "admin" ? (
              <Link href="/admin" className="rounded-lg bg-slate-100 px-2.5 py-1 hover:bg-slate-200">
                الإدارة
              </Link>
            ) : null}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>

      <nav className="fixed bottom-0 inset-x-0 z-40 flex items-center justify-around border-t border-slate-200 bg-white py-2 lg:hidden">
        {links.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 text-[11px] ${
                active ? "font-bold text-[#0f4c81]" : "text-slate-600"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
