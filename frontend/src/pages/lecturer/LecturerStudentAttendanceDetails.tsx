import React, { useEffect, useState } from "react";
import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import axios from "axios";

import {
  FaArrowLeft,
  FaUser,
  FaBook,
} from "react-icons/fa";

interface AttendanceRecord {
  id: number;
  session_id: number | null;
  attendance_date: string;
  status: "Present" | "Absent";

  class_id: number;
  unit_id: number;

  start_time: string | null;
  end_time: string | null;

  class_code: string;
  unit_code: string;
  unit_name: string;

  admission_number: string;
  full_name: string;
  stream: string | null;
}

const LecturerStudentAttendanceDetails: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const studentId = searchParams.get("studentId");
  const classId = searchParams.get("classId");
  const unitId = searchParams.get("unitId");

  const [records, setRecords] = useState<
    AttendanceRecord[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      if (!studentId) {
        setError("Student ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
const response = await axios.get(
  `http://localhost:5173/api/attendance/student-history?student_id=${studentId}&class_id=${classId || ""}&unit_id=${unitId || ""}`
);

        console.log(
          "STUDENT ATTENDANCE HISTORY:",
          response.data
        );

        if (!response.data?.success) {
          setError(
            response.data?.message ||
              "Failed to load student attendance."
          );
          return;
        }

        setRecords(
          Array.isArray(response.data.data)
            ? response.data.data
            : []
        );
      } catch (error: any) {
        console.error(
          "STUDENT ATTENDANCE HISTORY ERROR:",
          error
        );

        console.error(
          "SERVER RESPONSE:",
          error.response?.data
        );

        setError(
          error.response?.data?.message ||
            "Failed to load student attendance history."
        );

        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [studentId, classId, unitId]);

  // ==========================================
  // LOADING
  // ==========================================
  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Student Attendance
        </h1>

        <p className="mt-4 text-gray-500">
          Loading attendance history...
        </p>
      </div>
    );
  }

  // ==========================================
  // CALCULATE SUMMARY FROM REAL DATA
  // ==========================================
  const presentCount = records.filter(
    (record) => record.status === "Present"
  ).length;

  const absentCount = records.filter(
    (record) => record.status === "Absent"
  ).length;

  const totalClasses = records.length;

  const percentage =
    totalClasses > 0
      ? Math.round(
          (presentCount / totalClasses) * 100
        )
      : 0;

  const student = records[0];

  return (
    <div className="p-8">

      {/* BACK */}
      <button
        onClick={() =>
          navigate(
            `/lecturer/attendance-history?classId=${classId}&unitId=${unitId}`
          )
        }
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6"
      >
        <FaArrowLeft />
        Back to Attendance
      </button>

      {/* ERROR */}
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* STUDENT HEADER */}
      {student ? (
        <div className="bg-white rounded-xl shadow-md border p-6 mb-8">

          <div className="flex items-center gap-4">

            <div className="bg-blue-100 p-4 rounded-full">
              <FaUser className="text-blue-600 text-2xl" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {student.full_name}
              </h1>

              <p className="text-gray-500">
                {student.admission_number}
              </p>

              <p className="text-gray-500">
                Stream {student.stream || "-"}
              </p>
            </div>

          </div>

          {/* UNIT */}
          <div className="mt-6 pt-6 border-t flex items-center gap-3">

            <FaBook className="text-blue-600" />

            <div>
              <p className="text-sm text-gray-400">
                Unit
              </p>

              <p className="font-semibold text-gray-800">
                {student.unit_code} —{" "}
                {student.unit_name}
              </p>
            </div>

          </div>

        </div>
      ) : (
        !error && (
          <div className="bg-white rounded-xl shadow p-8 mb-8 text-center text-gray-500">
            No attendance records found for this student.
          </div>
        )
      )}

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">

        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-sm text-gray-500">
            Present
          </p>

          <p className="text-3xl font-bold text-green-600 mt-2">
            {presentCount}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-sm text-gray-500">
            Absent
          </p>

          <p className="text-3xl font-bold text-red-600 mt-2">
            {absentCount}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-sm text-gray-500">
            Total Classes
          </p>

          <p className="text-3xl font-bold text-gray-800 mt-2">
            {totalClasses}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-sm text-gray-500">
            Attendance
          </p>

          <p
            className={`text-3xl font-bold mt-2 ${
              percentage >= 75
                ? "text-green-600"
                : percentage >= 50
                ? "text-yellow-600"
                : "text-red-600"
            }`}
          >
            {percentage}%
          </p>
        </div>

      </div>

      {/* HISTORY TABLE */}
      <div className="bg-white rounded-xl shadow-md border overflow-hidden">

        <div className="p-5 border-b">
          <h2 className="text-xl font-bold text-gray-800">
            Attendance History
          </h2>

          <p className="text-gray-500 mt-1">
            Date-by-date attendance records.
          </p>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full">

            <thead className="bg-gray-100">

              <tr>

                <th className="p-4 text-left">
                  #
                </th>

                <th className="p-4 text-left">
                  Date
                </th>

                <th className="p-4 text-left">
                  Session
                </th>

                <th className="p-4 text-left">
                  Start Time
                </th>

                <th className="p-4 text-left">
                  End Time
                </th>

                <th className="p-4 text-center">
                  Status
                </th>

              </tr>

            </thead>

            <tbody>

              {records.length === 0 ? (

                <tr>

                  <td
                    colSpan={6}
                    className="p-10 text-center text-gray-500"
                  >
                    No attendance records found.
                  </td>

                </tr>

              ) : (

                records.map(
                  (record, index) => (

                    <tr
                      key={record.id}
                      className="border-t hover:bg-gray-50"
                    >

                      <td className="p-4">
                        {index + 1}
                      </td>

                      <td className="p-4 font-medium">
                        {record.attendance_date}
                      </td>

                      <td className="p-4">
                        {record.session_id
                          ? `Session ${record.session_id}`
                          : "-"}
                      </td>

                      <td className="p-4">
                        {record.start_time || "-"}
                      </td>

                      <td className="p-4">
                        {record.end_time || "-"}
                      </td>

                      <td className="p-4 text-center">

                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            record.status === "Present"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {record.status}
                        </span>

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
};

export default LecturerStudentAttendanceDetails;
