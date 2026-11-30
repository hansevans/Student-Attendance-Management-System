import { useState, useEffect } from "react";
import type { StudentClass } from "../../types/studentClass";

interface Props {
  initialData?: StudentClass;
  onSubmit: (data: Omit<StudentClass, "id">) => void;
}

export default function ClassForm({ initialData, onSubmit }: Props) {
  const [formData, setFormData] = useState<Omit<StudentClass, "id">>({
    classCode: "",
    courseId: 2,
courseName: "",
    level: 6,
    stream: "A",
    academicYear: "",
    status: "Active",
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        classCode: initialData.classCode,
        courseId: initialData.courseId,
        courseName: initialData.courseName,
        level: initialData.level,
        stream: initialData.stream,
        academicYear: initialData.academicYear,
        status: initialData.status,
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
      name === "level" || name === "courseId"
        ? Number(value)
        : value,
  }));
};

  const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();

  console.log("Submit clicked");
  console.log(formData);

  onSubmit(formData);
};
  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      <div>
        <label className="block mb-1 font-medium">Class Code</label>
        <input
          type="text"
          name="classCode"
          value={formData.classCode}
          onChange={handleChange}
          className="w-full border rounded-lg px-3 py-2"
          required
        />
      </div>

      <div>
        <label className="block mb-1 font-medium">Course Name</label>
        <select
  name="courseId"
  value={formData.courseId}
  onChange={handleChange}
  className="w-full border rounded-lg px-3 py-2"
>
  <option value={2}>Telecommunication Engineering</option>
</select>
      </div>

      <div>
        <label className="block mb-1 font-medium">Level</label>
        <input
          type="number"
          name="level"
          value={formData.level}
          onChange={handleChange}
          className="w-full border rounded-lg px-3 py-2"
          required
        />
      </div>s

      <div>
        <label className="block mb-1 font-medium">Stream</label>
        <select
          name="stream"
          value={formData.stream}
          onChange={handleChange}
          className="w-full border rounded-lg px-3 py-2"
        >
          <option>A</option>
          <option>B</option>
          <option>C</option>
        </select>
      </div>

      <div>
        <label className="block mb-1 font-medium">Academic Year</label>
        <input
          type="text"
          name="academicYear"
          value={formData.academicYear}
          onChange={handleChange}
          className="w-full border rounded-lg px-3 py-2"
          placeholder="2025/2026"
          required
        />
      </div>

      <div>
        <label className="block mb-1 font-medium">Status</label>
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="w-full border rounded-lg px-3 py-2"
        >
          <option>Active</option>
          <option>Inactive</option>
        </select>
      </div>

      <button
        type="submit"
        className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
      >
        Save Class
      </button>

    </form>
  );
}
