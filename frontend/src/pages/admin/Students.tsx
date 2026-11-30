import { useEffect, useState } from "react";
import { FaPlus, FaEdit, FaTrash, FaSearch } from "react-icons/fa";
import api from "../../services/api";
import StudentModal from "../../components/students/StudentModal";
import type { Student } from "../../types/student";

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // ==========================
  // Load Students
  // ==========================
  const fetchStudents = async () => {
    try {
      const res = await api.get("/students");

      const formatted: Student[] = res.data.map((s: any) => ({
        id: s.id,
        admissionNumber: s.admission_number,
        firstName: s.first_name,
        lastName: s.last_name,
        gender: s.gender,
        department: s.department,
        course: s.course ?? "",
        className: s.class_name,
        stream: s.stream,
        status: s.status,
      }));

      setStudents(formatted);
    } catch (err) {
      console.error("Failed to load students:", err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // ==========================
  // Save Student
  // ==========================
  const handleSaveStudent = async (student: Student) => {
    const payload = {
      admission_number: student.admissionNumber,
      first_name: student.firstName,
      last_name: student.lastName,
      gender: student.gender,
      department: student.department,
      class_name: student.className,
      stream: student.stream,
      status: student.status,
      email: "",
      phone: "",
    };

    try {
      if (editingStudent) {
        await api.put(`/students/${student.id}`, payload);
      } else {
        await api.post("/students", payload);
      }

      await fetchStudents();
      setEditingStudent(null);
      setOpenModal(false);
    } catch (err) {
      console.error("Save failed:", err);
      alert("Failed to save student.");
    }
  };  // ==========================
  // Delete Student
  // ==========================
  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this student?")) return;

    try {
      await api.delete(`/students/${id}`);
      await fetchStudents();
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete student.");
    }
  };

  // ==========================
  // Edit Student
  // ==========================
  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setOpenModal(true);
  };

  // ==========================
  // Search
  // ==========================
  const filteredStudents = students.filter((student) =>
    `${student.admissionNumber}
     ${student.firstName}
     ${student.lastName}
     ${student.department}
     ${student.className}
     ${student.stream}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Student Management</h1>
          <p className="text-gray-500">
            Register and manage students.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingStudent(null);
            setOpenModal(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg flex items-center gap-2"
        >
          <FaPlus />
          Add Student
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow p-4 flex items-center gap-3">
        <FaSearch className="text-gray-500" />

        <input
          type="text"
          placeholder="Search students..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full outline-none"
        />
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th className="p-4 text-left">Admission No</th>
              <th className="p-4 text-left">Student Name</th>
              <th className="p-4 text-left">Department</th>
              <th className="p-4 text-left">Class</th>
              <th className="p-4 text-left">Stream</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredStudents.map((student) => (
              <tr
                key={student.id}
                className="border-b hover:bg-gray-50"
              >
                <td className="p-4">{student.admissionNumber}</td>

                <td className="p-4">
                  {student.firstName} {student.lastName}
                </td>

                <td className="p-4">{student.department}</td>

                <td className="p-4">{student.className}</td>

                <td className="p-4">{student.stream}</td>

                <td className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      student.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {student.status}
                  </span>
                </td>

                <td className="p-4 text-center">
                  <button
                    onClick={() => handleEdit(student)}
                    className="text-blue-600 hover:text-blue-800 mr-4"
                  >
                    <FaEdit />
                  </button>

                  <button
                    onClick={() => handleDelete(student.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}

            {filteredStudents.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="text-center py-8 text-gray-500"
                >
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <StudentModal
        isOpen={openModal}
        student={editingStudent}
        onClose={() => {
          setOpenModal(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
      />
    </div>
  );
}
