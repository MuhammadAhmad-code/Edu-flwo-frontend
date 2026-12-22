import Link from "next/link";
import { BookOpen, Star, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatEgpFromPiasters } from "@/lib/formatters";
import type { CourseListItem } from "@/types/api";

export function CourseCard({ course }: { course: CourseListItem }) {
  return (
    <Card className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border-slate-200 bg-white transition hover:shadow-md">
      <div>
        <div className="flex h-36 items-end justify-between bg-gradient-to-bl from-[#0f4c81] to-[#1e3a5f] p-4 text-white">
          <div className="flex flex-wrap gap-1.5">
            {course.grade ? (
              <Badge className="bg-white/20 text-white hover:bg-white/25">
                {course.grade.name_ar}
              </Badge>
            ) : null}
            {course.subject ? (
              <Badge className="bg-amber-400/20 text-amber-100 hover:bg-amber-400/25">
                {course.subject.name_ar}
              </Badge>
            ) : null}
          </div>
          {course.rating_avg !== null ? (
            <span className="flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-xs">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {course.rating_avg}
            </span>
          ) : null}
        </div>
        <CardHeader className="pb-2">
          <CardTitle className="line-clamp-2 text-base font-bold text-slate-900">
            <Link href={`/courses/${course.slug}`} className="hover:text-[#0f4c81]">
              {course.title}
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-600">
          {course.short_description ? (
            <p className="line-clamp-2 text-xs leading-relaxed">{course.short_description}</p>
          ) : null}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {course.teacher?.name ?? "معلم معتمد"}
            </span>
            <span className="flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5" />
              {course.lessons_count} درس
            </span>
          </div>
        </CardContent>
      </div>
      <CardFooter className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-3">
        <span className="font-bold text-[#0f4c81]">
          {formatEgpFromPiasters(course.price_piasters)}
        </span>
        <Link
          href={`/courses/${course.slug}`}
          className="text-xs font-semibold text-slate-700 hover:text-[#0f4c81]"
        >
          التفاصيل ←
        </Link>
      </CardFooter>
    </Card>
  );
}
