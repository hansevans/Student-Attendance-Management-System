
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaChalkboardTeacher,
  FaUsers,
  FaBook,
  FaCalendarDay,
  FaClock,
  FaMapMarkerAlt,
} from "react-icons/fa";

interface LecturerClass {
  id: number;
  class_code: string;
  course_id: number | null;
  course_name: string | null;
  student_count: number;
  unit_count: number;
}

interface TodayLesson {
  id: number;
  class_id: number;
  unit_id: number;
  class_code: string;
  unit_code: string;
  unit_name: string;
  start_time: string;
  end_time: string;
  room: string | null;
  lesson_status: "Upcoming" | "Ongoing" | "Completed";
}

const LecturerDashboard = () => {
  const navigate = useNavigate();

  const [classes, setClasses] = useState<LecturerClass[]>([]);
  const [lessons, setLessons] = useState<TodayLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timetableError, setTimetableError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");
        setTimetableError("");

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

        // Fetch assigned classes
        try {
          const classRes = await axios.get(
            `http://localhost:5173/api/lecturers/my-classes?lecturer_id=${user.id}`
          );

          if (classRes.data.success) {
            setClasses(
              Array.isArray(classRes.data.data)
                ? classRes.data.data
                : []
            );
          } else {
            setError(
              classRes.data.message ||
                "Failed to load your classes."
            );
          }
        } catch (err) {
          console.error("FAILED TO LOAD CLASSES:", err);
          setError("Failed to load your assigned classes.");
        }

        // Fetch today's timetable
        try {
          const timetableRes = await axios.get(
            `http://localhost:5173/api/lecturers/my-timetable?lecturer_id=${user.id}`
          );

          if (timetableRes.data.success) {
            setLessons(
              Array.isArray(timetableRes.data.data)
                ? timetableRes.data.data
                : []
            );
          } else {
            setTimetableError(
              timetableRes.data.message ||
                "Could not load today's timetable."
            );
          }
        } catch (err) {
          console.error("FAILED TO LOAD TIMETABLE:", err);
          setTimetableError(
            "Could not load today's lessons. Check the timetable API."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatTime = (time: string) => {
    if (!time) return "--:--";
    return time.slice(0, 5);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Ongoing":
        return "bg-green-100 text-green-700";

      case "Completed":
        return "bg-gray-100 text-gray-600";

      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Lecturer Dashboard
        </h1>
        <p className="mt-4 text-gray-500">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="p-8">

      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Lecturer Dashboard
        </h1>

        <p className="text-gray-500 mt-2">
          Your daily teaching schedule and assigned classes
        </p>
      </div>

      {/* GENERAL ERROR */}
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* TODAY'S TIMETABLE */}
      <section className="mb-10">

        <div className="flex items-center gap-3 mb-5">
          <FaCalendarDay className="text-blue-600 text-2xl" />

          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Today's Lessons
            </h2>

            <p className="text-gray-500 text-sm">
              Your scheduled lessons for today
            </p>
          </div>
        </div>

        {timetableError && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">
            {timetableError}
          </div>
        )}

        {!timetableError && lessons.length === 0 && (
          <div className="bg-white rounded-xl shadow p-8 text-center">
            <FaCalendarDay className="mx-auto text-5xl text-gray-300 mb-4" />

            <h3 className="text-xl font-semibold text-gray-700">
              No Lessons Scheduled Today
            </h3>

            <p className="text-gray-500 mt-2">
              Your timetable currently has no lessons scheduled for today.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="bg-white rounded-xl shadow-md border border-gray-200 p-6"
            >

              <div className="flex justify-between items-start gap-3 mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    {lesson.class_code}
                  </h3>

                  <p className="text-blue-600 font-semibold mt-1">
                    {lesson.unit_code}
                  </p>

                  <p className="text-gray-600">
                    {lesson.unit_name}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ${getStatusStyle(
                    lesson.lesson_status
                  )}`}
                >
                  {lesson.lesson_status || "Upcoming"}
                </span>
              </div>

              <div className="space-y-3 text-gray-700 mb-6">

                <div className="flex items-center gap-3">
                  <FaClock className="text-blue-600" />

                  <span>
                    {formatTime(lesson.start_time)} -{" "}
                    {formatTime(lesson.end_time)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <FaMapMarkerAlt className="text-red-500" />

                  <span>
                    {lesson.room || "Room not specified"}
                  </span>
                </div>

              </div>

              <button
                onClick={() =>
                  navigate(
                    `/lecturer/attendance?classId=${lesson.class_id}&unitId=${lesson.unit_id}`
                  )
                }
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
              >
                Take Attendance
              </button>

            </div>
          ))}
        </div>
      </section>

      {/* ASSIGNED CLASSES */}
      <section>

        <div className="flex items-center gap-3 mb-5">
          <FaChalkboardTeacher className="text-blue-600 text-2xl" />

          <h2 className="text-2xl font-bold text-gray-800">
            My Assigned Classes
          </h2>
        </div>

        {!error && classes.length === 0 && (
          <div className="bg-white rounded-xl shadow p-8 text-center">
            <FaChalkboardTeacher className="mx-auto text-5xl text-gray-300 mb-4" />

            <h3 className="text-xl font-semibold text-gray-700">
              No Classes Assigned
            </h3>

            <p className="text-gray-500 mt-2">
              You currently have no classes assigned to you.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {classes.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-md p-6 border border-gray-200"
            >

              <div className="flex items-center gap-4 mb-5">
                <FaChalkboardTeacher className="text-blue-600 text-3xl" />

                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    {item.class_code}
                  </h3>

                  <p className="text-gray-500">
                    {item.course_name || "Course not specified"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-3 text-gray-700">
                <FaUsers className="text-blue-600" />
                <span>{item.student_count} Students</span>
              </div>

              <div className="flex items-center gap-3 mb-6 text-gray-700">
                <FaBook className="text-green-600" />
                <span>{item.unit_count} Assigned Units</span>
              </div>

              <button
                onClick={() =>
                  navigate(`/lecturer/classes/${item.id}`)
                }
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
              >
                View Class
              </button>

            </div>
          ))}

        </div>
      </section>

    </div>
  );
};

export default LecturerDashboard;
