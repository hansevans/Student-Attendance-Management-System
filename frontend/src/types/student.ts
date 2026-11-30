export interface Student {
  id: number;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  gender: "Male" | "Female";
  email?: string;
  phone?: string;
  department: string;
  className: string;
  stream: "A" | "B";
  status: "Active" | "Inactive";
}
