import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaChalkboardTeacher,
  FaUsers,
  FaBook,
  FaClipboardCheck,
} from "react-icons/fa";

interface ClassAssignment {
  class_id: number;
  class_code: string;
  course_id: number;
  course_name: string;

  unit_id: number;
  unit_code: string;
  unit_name: string;

  student_count: number;
}

const MyClasses = () => {
  const navigate = useNavigate();

  const [assignments, setAssignments] = useState<ClassAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadClasses = async () => {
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

        console.log("Loading classes for lecturer:", user.id);

       
const response = await axios.get(
  `http://localhost:5173/api/lecturers/my-classes?lecturer_id=${user.id}`
);
        

        console.log("MY CLASSES RESPONSE:", response.data);

        if (
          response.data.success &&
          Array.isArray(response.data.data)
        ) {
          setAssignments(response.data.data);
        } else {
          setAssignments([]);
          setError("No classes assigned to you.");
        }

      } catch (error) {
        console.error("FAILED TO LOAD LECTURER CLASSES:", error);
        setError("Failed to load your assigned classes.");
      } finally {
        setLoading(false);
      }
    };

    loadClasses();
  }, []);

  // =======================================
  // LOADING
  // =======================================

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-gray-800">
          My Classes
        </h1>

        <p className="mt-4 text-gray-500">
          Loading your assigned classes...
        </p>
      </div>
    );
  }

  // =======================================
  // PAGE
  // =======================================

  return (
    <div className="p-8">

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          My Classes
        </h1>

        <p className="text-gray-500 mt-2">
          Classes and units assigned to you.
        </p>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {assignments.length === 0 && !error && (
        <div className="bg-white rounded-xl shadow p-8 text-center">
          <FaBook className="mx-auto text-5xl text-gray-300 mb-4" />

          <h2 className="text-xl font-semibold text-gray-700">
            No Classes Assigned
          </h2>

          <p className="text-gray-500 mt-2">
            The administrator has not assigned any classes to you yet.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {assignments.map((item) => (

          <div
            key={`${item.class_id}-${item.unit_id}`}
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200"
          >

            {/* CLASS */}

            <div className="flex items-center gap-4 mb-6">

              <div className="bg-blue-100 p-4 rounded-xl">
                <FaChalkboardTeacher className="text-3xl text-blue-600" />
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {item.class_code}
                </h2>

                <p className="text-gray-500">
                  Class
                </p>
              </div>

            </div>


            {/* COURSE */}

            <div className="mb-5">

              <p className="text-sm text-gray-400">
                Course
              </p>

              <p className="font-semibold text-gray-800">
                {item.course_name || "N/A"}
              </p>

            </div>


            {/* UNIT */}

            <div className="mb-5">

              <p className="text-sm text-gray-400">
                Unit
              </p>

              <p className="font-bold text-gray-800">
                {item.unit_code}
              </p>

              <p className="text-gray-600">
                {item.unit_name}
              </p>

            </div>


            {/* STUDENTS */}

            <div className="flex items-center gap-2 mb-6 text-gray-600">

              <FaUsers />

              <span>
                {item.student_count} Students
              </span>

            </div>


            {/* TAKE ATTENDANCE */}

            <button
              onClick={() => {

                console.log(
                  "TAKING ATTENDANCE:",
                  {
                    classId: item.class_id,
                    unitId: item.unit_id,
                  }
                );

                navigate(
                  `/lecturer/attendance?classId=${item.class_id}&unitId=${item.unit_id}`
                );
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
            >

              <FaClipboardCheck />

              Take Attendance

            </button>

          </div>

        ))}

      </div>

    </div>
  );
};

export default MyClasses;
