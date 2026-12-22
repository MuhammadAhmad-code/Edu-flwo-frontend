export type UserRole = "student" | "teacher" | "admin";

export interface Grade {
  id: number;
  name_ar: string;
  name_en: string;
  slug: string;
  stage: "preparatory" | "secondary";
  sort_order: number;
}

export interface Subject {
  id: number;
  name_ar: string;
  name_en: string;
  slug: string;
  icon: string | null;
}

export interface User {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  status: string;
  locale: "ar" | "en";
  roles: UserRole[];
  student_profile?: {
    grade_id: number | null;
    grade?: Grade | null;
    governorate: string | null;
  } | null;
  teacher_profile?: {
    slug: string;
    headline: string | null;
    status: string;
    is_verified: boolean;
  } | null;
  created_at?: string;
}

export interface CourseListItem {
  id: number;
  title: string;
  slug: string;
  short_description: string | null;
  price_piasters: number;
  currency: string;
  lessons_count: number;
  rating_avg: number | null;
  is_featured: boolean;
  teacher: {
    user_id: number;
    name: string | null;
    slug: string | null;
  };
  grade: Grade | null;
  subject: Subject | null;
}

export interface CourseLessonSummary {
  id: number;
  section_id: number;
  course_id: number;
  title: string;
  lesson_type: string;
  duration_seconds: number;
  is_free_preview: boolean;
  sort_order: number;
}

export interface CourseSection {
  id: number;
  course_id: number;
  title: string;
  sort_order: number;
  lessons: CourseLessonSummary[];
}

export interface CourseDetail extends CourseListItem {
  description: string | null;
  access_duration_days: number | null;
  is_enrolled: boolean;
  is_favorite: boolean;
  sections: CourseSection[];
}

export interface TeacherListItem {
  user_id: number;
  name: string | null;
  slug: string;
  headline: string | null;
  bio: string | null;
  years_experience: number;
  is_verified: boolean;
  grades: Pick<Grade, "id" | "name_ar" | "name_en">[];
  subjects: Pick<Subject, "id" | "name_ar" | "name_en">[];
}

export interface ApiResponseEnvelope<T> {
  data: T;
  meta?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
  };
  message: string;
}
