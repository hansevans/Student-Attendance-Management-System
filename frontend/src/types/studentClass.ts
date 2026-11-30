export interface StudentClass {
  id: number;
  classCode: string;
  courseId: number;
  courseName: string;
  level: number;
  stream: string;
  academicYear: string;
  status: "Active" | "Inactive";
}
