import { useEffect, useState } from "react";
import type { Student } from "../../types/student";

const departments = [
  "Telecommunication Engineering",
  "Electrical Engineering",
  "Information Technology",
  "Building Technology",
];

const classes = [
  "TEL/600/M24",
  "TEL/600/S24",
  "TEL/600/J25",
  "TEL/600/M25",
  "TEL/600/S25",
  "TEL/600/J26",
  "TEL/600/M26",
];

const streams: ("A" | "B")[] = ["A", "B"];

const statuses: ("Active" | "Inactive")[] = [
  "Active",
  "Inactive",
];

type StudentFormProps = {
  student?: Student | null;
  onSave: (student: Student) => void;
  onCancel: () => void;
};

export default function StudentForm({
  student,
  onSave,
  onCancel,
}: StudentFormProps) {
  const [formData, setFormData] = useState<Student>({
    id: Date.now(),
    admissionNumber: "",
    firstName: "",
    lastName: "",
    gender: "Male",
    department: "Telecommunication Engineering",
    className: "TEL/600/M25",
    stream: "A",
    status: "Active",
  });

  useEffect(() => {
    if (student) {
      setFormData(student);
    }
  }, [student]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.admissionNumber.trim() ||
      !formData.firstName.trim() ||
      !formData.lastName.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-2 gap-5">

        <div>
          <label className="block font-medium mb-2">
            Admission Number
          </label>
          <input
            type="text"
            name="admissionNumber"
            value={formData.admissionNumber}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block font-medium mb-2">
            First Name
          </label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block font-medium mb-2">
            Last Name
          </label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block font-medium mb-2">
            Gender
          </label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>

        <div>
          <label className="block font-medium mb-2">
            Department
          </label>
          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-medium mb-2">
            Class
          </label>
          <select
            name="className"
            value={formData.className}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            {classes.map((className) => (
              <option key={className} value={className}>
                {className}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-medium mb-2">
            Stream
          </label>
          <select
            name="stream"
            value={formData.stream}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            {streams.map((stream) => (
              <option key={stream} value={stream}>
                {stream}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-medium mb-2">
            Status
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

      </div>

      <div className="flex justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 border rounded-lg hover:bg-gray-100"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {student ? "Update Student" : "Save Student"}
        </button>
      </div>
    </form>
  );
}
