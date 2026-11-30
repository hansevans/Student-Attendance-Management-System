import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaPlus, FaEdit, FaTrash, FaSearch } from "react-icons/fa";

import ClassModal from "../../components/classes/ClassModal";
import type { StudentClass } from "../../types/studentClass";

const API = "http://localhost:5173/api/classes";

export default function Classes() {
  const navigate = useNavigate();

  const [classes, setClasses] = useState<StudentClass[]>([]);
  const [filteredClasses, setFilteredClasses] = useState<StudentClass[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState<StudentClass | undefined>();

  // ==========================
  // Load Classes
  // ==========================
  const fetchClasses = async () => {
    try {
      const res = await axios.get(API);

      const data: StudentClass[] = res.data.data.map((item: any) => ({
        id: item.id,
        classCode: item.class_code,
        courseId: item.course_id,
        courseName: item.course_name,
        level: item.level,
        stream: item.stream,
        academicYear: item.academic_year,
        status: item.status,
      }));

      setClasses(data);
      setFilteredClasses(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // ==========================
  // Search
  // ==========================
  useEffect(() => {
    const filtered = classes.filter(
      (cls) =>
        cls.classCode.toLowerCase().includes(search.toLowerCase()) ||
        cls.courseName.toLowerCase().includes(search.toLowerCase())
    );

    setFilteredClasses(filtered);
  }, [search, classes]);

  // ==========================
  // Save Class
  // ==========================
  const saveClass = async (data: Omit<StudentClass, "id">) => {
    try {
      if (editingClass) {
        await axios.put(`${API}/${editingClass.id}`, data);
      } else {
        await axios.post(API, data);
      }

      fetchClasses();
      setEditingClass(undefined);
      setShowModal(false);
    } catch (err: any) {
      console.log(err.response?.data);
      console.error(err);
    }
  };

  // ==========================
  // Delete Class
  // ==========================
  const deleteClass = async (id: number) => {
    try {
      await axios.delete(`${API}/${id}`);
      fetchClasses();
    } catch (err: any) {
      console.log(err.response?.data);
      console.log(err.response?.status);
      console.error(err);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Classes Management</h1>

        <button
          onClick={() => {
            setEditingClass(undefined);
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <FaPlus />
          Add Class
        </button>
      </div>

      <div className="relative mb-6">
        <FaSearch className="absolute left-3 top-3 text-gray-400" />

        <input
          type="text"
          placeholder="Search class or course..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg pl-10 pr-4 py-2 w-full"
        />
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left px-4 py-3">Class</th>
              <th className="text-left px-4 py-3">Course</th>
              <th className="text-left px-4 py-3">Level</th>
              <th className="text-left px-4 py-3">Stream</th>
              <th className="text-left px-4 py-3">Academic Year</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-center px-4 py-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredClasses.map((cls) => (
              <tr key={cls.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">
                  <button
                    onClick={() => navigate(`/classes/${cls.id}`)}
                    className="text-blue-600 hover:text-blue-800 hover:underline font-semibold"
                  >
                    {cls.classCode} - {cls.stream}
                  </button>
                </td>

                <td className="px-4 py-3">{cls.courseName}</td>

                <td className="px-4 py-3">Level {cls.level}</td>

                <td className="px-4 py-3">{cls.stream}</td>

                <td className="px-4 py-3">{cls.academicYear}</td>

                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded text-white ${
                      cls.status === "Active"
                        ? "bg-green-600"
                        : "bg-red-600"
                    }`}
                  >
                    {cls.status}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <div className="flex justify-center gap-3">
                    <button
                      className="text-blue-600"
                      onClick={() => {
                        setEditingClass(cls);
                        setShowModal(true);
                      }}
                    >
                      <FaEdit />
                    </button>

                    <button
                      className="text-red-600"
                      onClick={() => deleteClass(cls.id)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredClasses.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="text-center py-8 text-gray-500"
                >
                  No classes found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ClassModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingClass(undefined);
        }}
        initialData={editingClass}
        onSubmit={saveClass}
      />
    </div>
  );
}
