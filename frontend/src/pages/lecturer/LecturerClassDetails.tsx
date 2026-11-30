import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaArrowLeft,
  FaUsers,
  FaBook,
  FaClipboardCheck,
} from "react-icons/fa";

interface ClassDetails {
  id: number;
  class_code: string;
  course_name: string | null;
  student_count: number;
  unit_count: number;
}

export default function LecturerClassDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [classDetails, setClassDetails] =
    useState<ClassDetails | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadClass = async () => {
      try {
        setLoading(true);
        setError("");

        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
          setError("Lecturer is not logged in.");
          return;
        }

        const user = JSON.parse(storedUser);

        if (!user.id) {
          setError("Lecturer ID is missing.");
          return;
        }

        const response = await axios.get(
          `http://localhost:5173/api/lecturers/my-classes?lecturer_id=${user.id}`
        );

        console.log("LECTURER CLASS DETAILS:", response.data);

        if (!response.data.success) {
          setError(
            response.data.message ||
              "Failed to load class."
          );
          return;
        }

       const classes = Array.isArray(response.data.data)
  ? response.data.data
  : [];

console.log("URL CLASS ID:", id);
console.log("LECTURER CLASSES:", classes);

const foundClass = classes.find(
  (item: any) =>
    Number(item.class_id ?? item.id) === Number(id)
);

        if (!foundClass) {
          setError("Class not found or not assigned to you.");
          return;
        }

        setClassDetails({
          id: Number(foundClass.class_id ?? foundClass.id),
          class_code: foundClass.class_code,
          course_name: foundClass.course_name || null,
          student_count: Number(
            foundClass.student_count || 0
          ),
          unit_count: Number(
            foundClass.unit_count || 0
          ),
        });

      } catch (err) {
        console.error(
          "FAILED TO LOAD CLASS:",
          err
        );

        setError("Failed to load class details.");
      } finally {
        setLoading(false);
      }
    };

    loadClass();
  }, [id]);

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Class Details
        </h1>

        <p className="mt-4 text-gray-500">
          Loading class...
        </p>
      </div>
    );
  }

  if (error || !classDetails) {
    return (
      <div className="p-8">

        <button
          onClick={() =>
            navigate("/lecturer/dashboard")
          }
          className="flex items-center gap-2 text-blue-600 mb-6"
        >
          <FaArrowLeft />
          Back to Dashboard
        </button>

        <div className="bg-red-100 text-red-700 p-4 rounded-lg">
          {error || "Class not found."}
        </div>

      </div>
    );
  }

  return (
    <div className="p-8">

      {/* BACK */}
      <button
        onClick={() =>
          navigate("/lecturer/dashboard")
        }
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6"
      >
        <FaArrowLeft />
        Back to Dashboard
      </button>

      {/* HEADER */}
      <div className="mb-8">

        <h1 className="text-3xl font-bold text-gray-800">
          {classDetails.class_code}
        </h1>

        <p className="text-gray-500 mt-2">
          {classDetails.course_name ||
            "Course not specified"}
        </p>

      </div>

      {/* CLASS INFORMATION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* STUDENTS */}
        <div className="bg-white rounded-xl shadow-md p-6">

          <div className="flex items-center gap-4">

            <div className="bg-blue-100 p-4 rounded-xl">
              <FaUsers className="text-3xl text-blue-600" />
            </div>

            <div>
              <p className="text-gray-500">
                Students
              </p>

              <p className="text-2xl font-bold text-gray-800">
                {classDetails.student_count}
              </p>
            </div>

          </div>

        </div>

        {/* UNITS */}
        <div className="bg-white rounded-xl shadow-md p-6">

          <div className="flex items-center gap-4">

            <div className="bg-green-100 p-4 rounded-xl">
              <FaBook className="text-3xl text-green-600" />
            </div>

            <div>
              <p className="text-gray-500">
                Assigned Units
              </p>

              <p className="text-2xl font-bold text-gray-800">
                {classDetails.unit_count}
              </p>
            </div>

          </div>

        </div>

        {/* ATTENDANCE */}
        <div className="bg-white rounded-xl shadow-md p-6">

          <div className="flex items-center gap-4">

            <div className="bg-purple-100 p-4 rounded-xl">
              <FaClipboardCheck className="text-3xl text-purple-600" />
            </div>

            <div>
              <p className="text-gray-500">
                Attendance
              </p>

              <button
                onClick={() =>
                  navigate(
                    `/lecturer/attendance?classId=${classDetails.id}`
                  )
                }
                className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                Take Attendance
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
