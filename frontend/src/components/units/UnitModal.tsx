import { useEffect, useState } from "react";
import axios from "axios";
import type { Unit } from "../../types/unit";

interface Course {
  id: number;
  course_name: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (unit: Omit<Unit, "id" | "courseName" | "course_name">) => void;
  initialData?: Unit;
}

export default function UnitModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: Props) {
  const [courses, setCourses] = useState<Course[]>([]);

  const [form, setForm] = useState({
    unit_code: "",
    unit_name: "",
    course_id: "",
    semester: 1,
    credit_hours: 3,
    description: "",
  });

  useEffect(() => {
    axios
      .get("http://localhost:5173/api/courses")
      .then((res) => {
        setCourses(res.data.data || res.data);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (initialData) {
      setForm({
        unit_code: initialData.unit_code,
        unit_name: initialData.unit_name,
        course_id: String(initialData.course_id),
        semester: initialData.semester,
        credit_hours: initialData.credit_hours,
        description: initialData.description || "",
      });
    } else {
      setForm({
        unit_code: "",
        unit_name: "",
        course_id: "",
        semester: 1,
        credit_hours: 3,
        description: "",
      });
    }
  }, [initialData]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    onSubmit({
      unit_code: form.unit_code,
      unit_name: form.unit_name,
      course_id: Number(form.course_id),
      semester: Number(form.semester),
      credit_hours: Number(form.credit_hours),
      description: form.description,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white rounded-lg w-[600px] p-6">

        <h2 className="text-2xl font-bold mb-6">
          {initialData ? "Edit Unit" : "Add Unit"}
        </h2>

        <div className="space-y-4">

          <label className="block font-medium">
  Unit Code <span className="text-red-500">*</span>
</label>

<input
  className="w-full border rounded p-2"
  value={form.unit_code}
  onChange={(e) =>
    setForm({ ...form, unit_code: e.target.value })
  }
/>

          <input
            className="w-full border rounded p-2"
            placeholder="Unit Name"
            value={form.unit_name}
            onChange={(e) =>
              setForm({ ...form, unit_name: e.target.value })
            }
          />

          <select
            className="w-full border rounded p-2"
            value={form.course_id}
            onChange={(e) =>
              setForm({ ...form, course_id: e.target.value })
            }
          >
            <option value="">Select Course</option>

            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.course_name}
              </option>
            ))}
          </select>

          <label className="block font-medium">
  Semester <span className="text-red-500">*</span>
</label>

<select
  className="w-full border rounded p-2"
  value={form.semester}
  onChange={(e) =>
    setForm({
      ...form,
      semester: Number(e.target.value),
    })
  }
>
  <option value={1}>Semester 1</option>
  <option value={2}>Semester 2</option>
  <option value={3}>Semester 3</option>
  <option value={4}>Semester 4</option>
  <option value={5}>Semester 5</option>
  <option value={6}>Semester 6</option>
</select>
        <label className="block font-medium">
  Credit Hours
</label>

<select
  className="w-full border rounded p-2"
  value={form.credit_hours}
  onChange={(e) =>
    setForm({
      ...form,
      credit_hours: Number(e.target.value),
    })
  }
>
  <option value={1}>1</option>
  <option value={2}>2</option>
  <option value={3}>3</option>
  <option value={4}>4</option>
  <option value={5}>5</option>
  <option value={6}>6</option>
</select>

         

        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-300"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="px-4 py-2 rounded bg-blue-600 text-white"
          >
            Save
          </button>
        </div>

      </div>
    </div>
  );
}
