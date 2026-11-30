import { useEffect, useState } from "react";
import axios from "axios";
import { FaPlus, FaEdit, FaTrash, FaSearch } from "react-icons/fa";

import CourseModal from "../../components/courses/CourseModal";
import type { Course } from "../../types/course";

type CourseFormData = {
  course_name: string;
  department_id: number | null;
  department_name?: string;
};

const API = "http://localhost:5173/api/courses";

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course>();

  // ==========================
  // Load Courses
  // ==========================
  const fetchCourses = async () => {
    try {
      const res = await axios.get(API);

      const data: Course[] = res.data.map((item: any) => ({
        id: item.id,
        course_name: item.course_name,
        department_id: item.department_id,
        department_name: item.department_name,
      }));

      setCourses(data);
      setFilteredCourses(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // ==========================
  // Search
  // ==========================
  useEffect(() => {
   const filtered = courses.filter(
  (course) =>
    (course.course_name ?? "")
      .toLowerCase()
      .includes(search.toLowerCase()) ||
    (course.department_name ?? "")
      .toLowerCase()
      .includes(search.toLowerCase())
);

    setFilteredCourses(filtered);
  }, [search, courses]);

  // ==========================
  // Save Course
  // ==========================
  const saveCourse = async (data: CourseFormData) => {
    try {
      const payload = {
        course_name: data.course_name,
        department_id: data.department_id,
      };

      if (editingCourse?.id) {
        await axios.put(`${API}/${editingCourse.id}`, payload);
      } else {
        await axios.post(API, payload);
      }

      setShowModal(false);
      setEditingCourse(undefined);
      fetchCourses();
    } catch (err: any) {
      console.log(err.response?.data);
      console.error(err);
    }
  };

  // ==========================
  // Delete Course
  // ==========================
  const deleteCourse = async (id: number) => {
    try {
      await axios.delete(`${API}/${id}`);
      fetchCourses();
    } catch (err: any) {
      console.log(err.response?.data);
      console.error(err);
    }
  };

  return (
    <div className="p-6">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Courses Management</h1>

        <button
          onClick={() => {
            setEditingCourse(undefined);
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <FaPlus />
          Add Course
        </button>
      </div>

      <div className="relative mb-6">
        <FaSearch className="absolute left-3 top-3 text-gray-400" />

        <input
          type="text"
          placeholder="Search course..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg pl-10 pr-4 py-2 w-full"
        />
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">

        <table className="min-w-full">

          <thead className="bg-gray-100">
            <tr>
              <th className="text-left px-4 py-3">Course Name</th>
              <th className="text-left px-4 py-3">Department</th>
              <th className="text-center px-4 py-3">Actions</th>
            </tr>
          </thead>

          <tbody>

            {filteredCourses.map((course) => (
              <tr
                key={course.id}
                className="border-t hover:bg-gray-50"
              >
                <td className="px-4 py-3 font-medium">
                  {course.course_name}
                </td>

                <td className="px-4 py-3">
                  {course.department_name}
                </td>

                <td className="px-4 py-3">
                  <div className="flex justify-center gap-3">

                    <button
                      className="text-blue-600"
                      onClick={() => {
                        setEditingCourse(course);
                        setShowModal(true);
                      }}
                    >
                      <FaEdit />
                    </button>

                    <button
                      className="text-red-600"
                      onClick={() => deleteCourse(course.id)}
                    >
                      <FaTrash />
                    </button>

                  </div>
                </td>
              </tr>
            ))}

            {filteredCourses.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="text-center py-8 text-gray-500"
                >
                  No courses found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      <CourseModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingCourse(undefined);
        }}
        initialData={editingCourse}
        onSubmit={saveCourse}
      />

    </div>
  );
}
