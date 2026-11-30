import React, { useEffect, useState } from "react";
import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import axios from "axios";

import {
  FaChalkboardTeacher,
  FaUsers,
  FaBook,
  FaArrowLeft,
  FaChartPie,
  FaDownload,
} from "react-icons/fa";

interface Assignment {
  class_id: number;
  class_code: string;

  course_id: number | null;
  course_name: string | null;

  unit_id: number;
  unit_code: string;
  unit_name: string;

  student_count: number;
}

interface StudentAttendance {
  student_id: number;
  admission_number: string;
  full_name: string;
  stream: string | null;

  present: number;
  absent: number;
  total_classes: number;
  attendance_percentage: number;
}

interface ClassInfo {
  id: number;
  class_code: string;
  stream: string | null;
}

interface UnitInfo {
  id: number;
  unit_code: string;
  unit_name: string;
}

interface AttendanceSummary {
  total_students: number;
  present: number;
  absent: number;
  attendance_percentage: number;
}

const LecturerAttendanceHistory: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const classId = searchParams.get("classId");
  const unitId = searchParams.get("unitId");

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [students, setStudents] = useState<StudentAttendance[]>([]);

  const [classInfo, setClassInfo] =
    useState<ClassInfo | null>(null);

  const [unitInfo, setUnitInfo] =
    useState<UnitInfo | null>(null);

  const [summary, setSummary] =
    useState<AttendanceSummary | null>(null);

  const [loadingAssignments, setLoadingAssignments] =
    useState(true);

  const [loadingAttendance, setLoadingAttendance] =
    useState(false);

  const [error, setError] = useState("");

  // ==================================================
  // DOWNLOAD ATTENDANCE AS CSV
  // ==================================================
  const downloadAttendanceCSV = () => {
    if (students.length === 0) {
      alert("There is no attendance data to download.");
      return;
    }

    const headers = [
      "Admission No.",
      "Student Name",
      "Stream",
      "Present",
      "Absent",
      "Total Classes",
      "Attendance %",
    ];

    const rows = students.map((student) => [
      student.admission_number,
      student.full_name,
      student.stream || "",
      student.present,
      student.absent,
      student.total_classes,
      `${student.attendance_percentage}%`,
    ]);

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      [csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    const className =
      classInfo?.class_code || "class";

    const unitName =
      unitInfo?.unit_code || "unit";

    link.download =
      `${className}_${unitName}_attendance.csv`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ==================================================
  // LOAD LECTURER ASSIGNMENTS
  // ==================================================
  useEffect(() => {
    const loadAssignments = async () => {
      try {
        setLoadingAssignments(true);
        setError("");

        const storedUser =
          localStorage.getItem("user");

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

        console.log(
          "LECTURER ASSIGNMENTS:",
          response.data
        );

        if (
          response.data?.success &&
          Array.isArray(response.data.data)
        ) {
          setAssignments(response.data.data);
        } else {
          setAssignments([]);

          setError(
            response.data?.message ||
              "No units assigned to you."
          );
        }
      } catch (error: any) {
        console.error(
          "LOAD ASSIGNMENTS ERROR:",
          error
        );

        console.error(
          "SERVER RESPONSE:",
          error.response?.data
        );

        setAssignments([]);

        setError(
          error.response?.data?.message ||
            "Failed to load assigned units."
        );
      } finally {
        setLoadingAssignments(false);
      }
    };

    loadAssignments();
  }, []);

  // ==================================================
  // LOAD ACTUAL ATTENDANCE DATA
  // ==================================================
  useEffect(() => {
    const loadAttendance = async () => {
      if (!classId || !unitId) {
        setStudents([]);
        setClassInfo(null);
        setUnitInfo(null);
        setSummary(null);
        return;
      }

      try {
        setLoadingAttendance(true);
        setError("");

        const url =
          'http://localhost:5173/api/attendance/class-summary' +
          `?class_id=${classId}&unit_id=${unitId}`;

        console.log(
          "ATTENDANCE HISTORY URL:",
          url
        );

        const response = await axios.get(url);  

        console.log(
          "ACTUAL ATTENDANCE API RESPONSE:",
          response.data
        );

        if (!response.data?.success) {
          setError(
            response.data?.message ||
              "Failed to load attendance."
          );
          return;
        }

        setClassInfo(
          response.data.class || null
        );

        setUnitInfo(
          response.data.unit || null
        );

        setSummary(
          response.data.summary || null
        );

        setStudents(
          Array.isArray(response.data.data)
            ? response.data.data
            : []
        );
      } catch (error: any) {
        console.error(
          "LOAD ATTENDANCE ERROR:",
          error
        );

        console.error(
          "SERVER RESPONSE:",
          error.response?.data
        );

        setStudents([]);
        setClassInfo(null);
        setUnitInfo(null);
        setSummary(null);

        setError(
          error.response?.data?.message ||
            "Failed to load attendance history."
        );
      } finally {
        setLoadingAttendance(false);
      }
    };

    loadAttendance();
  }, [classId, unitId]);

  // ==================================================
  // LOADING ASSIGNMENTS
  // ==================================================
  if (loadingAssignments) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Attendance History
        </h1>

        <p className="mt-4 text-gray-500">
          Loading your units...
        </p>
      </div>
    );
  }

  // ==================================================
  // SELECT CLASS + UNIT
  // ==================================================
  if (!classId || !unitId) {
    return (
      <div className="p-8">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Attendance History
          </h1>

          <p className="text-gray-500 mt-2">
            Select a class and unit to view attendance.
          </p>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {assignments.length === 0 && !error && (
          <div className="bg-white rounded-xl shadow p-10 text-center">

            <FaBook className="mx-auto text-5xl text-gray-300 mb-4" />

            <h2 className="text-xl font-semibold text-gray-700">
              No Units Assigned
            </h2>

            <p className="text-gray-500 mt-2">
              You currently have no units assigned to you.
            </p>

          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {assignments.map((assignment) => (

            <div
              key={`${assignment.class_id}-${assignment.unit_id}`}
              className="bg-white rounded-xl shadow-md border border-gray-200 p-6"
            >

              {/* CLASS */}
              <div className="flex items-center gap-4 mb-6">

                <div className="bg-blue-100 p-4 rounded-xl">
                  <FaChalkboardTeacher className="text-blue-600 text-3xl" />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    {assignment.class_code}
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
                  {assignment.course_name || "Not specified"}
                </p>

              </div>

              {/* UNIT */}
              <div className="mb-5">

                <p className="text-sm text-gray-400">
                  Unit
                </p>

                <p className="font-bold text-gray-800">
                  {assignment.unit_code}
                </p>

                <p className="text-gray-600">
                  {assignment.unit_name}
                </p>

              </div>

              {/* STUDENTS */}
              <div className="flex items-center gap-3 mb-6">

                <FaUsers className="text-blue-600" />

                <div>

                  <p className="text-sm text-gray-400">
                    Students
                  </p>

                  <p className="font-semibold text-gray-800">
                    {assignment.student_count}
                  </p>

                </div>

              </div>

              {/* VIEW ATTENDANCE */}
              <button
                onClick={() =>
                  navigate(
                    `/lecturer/attendance-history?classId=${assignment.class_id}&unitId=${assignment.unit_id}`
                  )
                }
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
              >
                View Attendance
              </button>

            </div>

          ))}

        </div>

      </div>
    );
  }

  // ==================================================
  // ATTENDANCE SUMMARY
  // ==================================================
  return (
    <div className="p-8">

      {/* BACK */}
      <button
        onClick={() =>
          navigate("/lecturer/attendance-history")
        }
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6"
      >
        <FaArrowLeft />
        Back to Units
      </button>

      {/* HEADER */}
      <div className="mb-8">

        <div className="flex items-center gap-4 mb-4">

          <div className="bg-blue-100 p-4 rounded-xl">
            <FaChalkboardTeacher className="text-blue-600 text-3xl" />
          </div>

          <div>

            <p className="text-sm text-gray-500">
              Class
            </p>

            <h1 className="text-3xl font-bold text-gray-800">
              {classInfo?.class_code || "-"}
            </h1>

          </div>

        </div>

        {/* UNIT */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">

          <div className="flex items-center gap-3">

            <FaBook className="text-blue-600 text-xl" />

            <div>

              <p className="text-sm text-blue-600">
                Unit
              </p>

              <h2 className="text-xl font-bold text-gray-800">
                {unitInfo?.unit_code || "-"} —{" "}
                {unitInfo?.unit_name || "Unknown Unit"}
              </h2>

            </div>

          </div>

        </div>

      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loadingAttendance && (
        <div className="bg-white rounded-xl shadow p-8 mb-6">
          <p className="text-gray-500">
            Loading attendance data...
          </p>
        </div>
      )}

      {/* SUMMARY */}
      {!loadingAttendance &&
        !error &&
        summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Students
              </p>

              <p className="text-3xl font-bold text-gray-800 mt-2">
                {summary.total_students}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Present
              </p>

              <p className="text-3xl font-bold text-green-600 mt-2">
                {summary.present}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Absent
              </p>

              <p className="text-3xl font-bold text-red-600 mt-2">
                {summary.absent}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow p-6">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-gray-500">
                    Attendance
                  </p>

                  <p className="text-3xl font-bold text-blue-600 mt-2">
                    {summary.attendance_percentage}%
                  </p>

                </div>

                <FaChartPie className="text-blue-600 text-3xl" />

              </div>

            </div>

          </div>
        )}

      {/* STUDENT ATTENDANCE HEADER + DOWNLOAD */}
      {!loadingAttendance &&
        !error &&
        students.length > 0 && (

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

            <div>

              <h2 className="text-xl font-bold text-gray-800">
                Student Attendance
              </h2>

              <p className="text-gray-500 mt-1">
                Attendance summary for this unit.
              </p>

            </div>

            <button
              type="button"
              onClick={downloadAttendanceCSV}
              className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
            >
              <FaDownload />
              Download CSV
            </button>

          </div>
        )}

      {/* STUDENT TABLE */}
      {!loadingAttendance &&
        !error && (

          <div className="bg-white rounded-xl shadow-md border overflow-hidden">

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-gray-100">

                  <tr>

                    <th className="p-4 text-left">
                      #
                    </th>

                    <th className="p-4 text-left">
                      Admission No.
                    </th>

                    <th className="p-4 text-left">
                      Student Name
                    </th>

                    <th className="p-4 text-left">
                      Stream
                    </th>

                    <th className="p-4 text-center">
                      Present
                    </th>

                    <th className="p-4 text-center">
                      Absent
                    </th>

                    <th className="p-4 text-center">
                      Total
                    </th>

                    <th className="p-4 text-center">
                      Attendance %
                    </th>

                    <th className="p-4 text-center">
                      Details
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {students.length === 0 ? (

                    <tr>

                      <td
                        colSpan={9}
                        className="p-10 text-center text-gray-500"
                      >
                        No attendance records found for this unit.
                      </td>

                    </tr>

                  ) : (

                    students.map(
                      (student, index) => (

                        <tr
                          key={student.student_id}
                          className="border-t hover:bg-gray-50"
                        >

                          <td className="p-4">
                            {index + 1}
                          </td>

                          <td className="p-4 font-medium">
                            {student.admission_number}
                          </td>

                          <td className="p-4 font-semibold">
                            {student.full_name}
                          </td>

                          <td className="p-4">
                            {student.stream || "-"}
                          </td>

                          <td className="p-4 text-center">
                            <span className="text-green-600 font-bold">
                              {student.present}
                            </span>
                          </td>

                          <td className="p-4 text-center">
                            <span className="text-red-600 font-bold">
                              {student.absent}
                            </span>
                          </td>

                          <td className="p-4 text-center font-semibold">
                            {student.total_classes}
                          </td>

                          <td className="p-4 text-center">

                            <span
                              className={`font-bold ${
                                student.attendance_percentage >= 75
                                  ? "text-green-600"
                                  : student.attendance_percentage >= 50
                                  ? "text-yellow-600"
                                  : "text-red-600"
                              }`}
                            >
                              {student.attendance_percentage}%
                            </span>

                          </td>

                          <td className="p-4 text-center">

                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/lecturer/attendance-history/student?studentId=${student.student_id}&classId=${classId}&unitId=${unitId}`
                                )
                              }
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition"
                            >
                              Details
                            </button>

                          </td>

                        </tr>

                      )
                    )

                  )}

                </tbody>

              </table>

            </div>

          </div>
        )}

    </div>
  );
};

export default LecturerAttendanceHistory;
