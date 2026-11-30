export interface Assignment {
  id: number;

  lecturer_id: number;
  lecturer: string;

  class_id: number;
  class_code: string;

  unit_id: number;
  unit_name: string;

  academic_year: string;

  status: "Active" | "Inactive";
}

export interface AssignmentFormData {
  lecturer_id: number;
  class_id: number;
  unit_id: number;
  academic_year: string;
  status: "Active" | "Inactive";
}
