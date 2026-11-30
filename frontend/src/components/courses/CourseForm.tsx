import { useEffect, useState } from "react";
import axios from "axios";
import type { Course } from "../../types/course";

interface Department {
  id: number;
  name: string;
  code: string;
}

export interface CourseFormData {
  course_name: string;
  department_id: number;
}

interface Props {
  initialData?: Course;
  onSubmit: (data: CourseFormData) => void;
}

export default function CourseForm({
  initialData,
  onSubmit,
}: Props) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [formData, setFormData] = useState<CourseFormData>({
    course_name: "",
    department_id: 0,
  });

  // Load departments
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5173/api/departments"
        );

        const data = res.data.data || res.data;

        setDepartments(data);
      } catch (error) {
        console.error("Failed to load departments:", error);
      }
    };

    fetchDepartments();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        course_name: initialData.course_name || "",
        department_id: initialData.department_id || 0,
      });
    } else {
      setFormData({
        course_name: "",
        department_id: 0,
      });
    }
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "department_id"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.department_id) {
      alert("Please select a department.");
      return;
    }

    console.log("Submitting:", formData);

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* Course Name */}
      <div>
        <label className="block font-medium mb-2">
          Course Name
        </label>

        <input
          type="text"
          name="course_name"
          value={formData.course_name}
          onChange={handleChange}
          placeholder="Enter course name"
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      {/* Department */}
      <div>
        <label className="block font-medium mb-2">
          Department
        </label>

        <select
          name="department_id"
          value={formData.department_id}
          onChange={handleChange}
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        >
          <option value={0}>Select Department</option>

          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name}
            </option>
          ))}
        </select>
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
        >
          {initialData ? "Update Course" : "Save Course"}
        </button>
      </div>

    </form>
  );
}