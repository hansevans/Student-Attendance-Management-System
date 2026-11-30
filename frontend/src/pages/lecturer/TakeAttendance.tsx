import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

interface Student {
  id: number;
  admission_number: string;
  full_name: string;
  stream: string | null;
}

export default function TakeAttendance() {
  const [searchParams] = useSearchParams();

  const classId = searchParams.get("classId");
  const unitId = searchParams.get("unitId");

  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] =
    useState<Record<number, string>>({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD STUDENTS
  // ==========================================
  useEffect(() => {
    const fetchStudents = async () => {
      if (!classId) {
        setError("Class not specified.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const url =
  `http://localhost:5173/api/classes/${classId}/students`;

        console.log("=================================");
        console.log("LECTURER ATTENDANCE");
        console.log("CLASS ID:", classId);
        console.log("UNIT ID:", unitId);
        console.log("REQUEST URL:", url);
        console.log("=================================");

        const res = await axios.get(url);

        console.log(
          "LECTURER API RESPONSE:",
          res.data
        );

        const data = Array.isArray(res.data?.data)
          ? res.data.data
          : [];

        console.log(
          "STUDENTS RECEIVED:",
          data
        );

        setStudents(data);

        // Default all students to Present
        const initialAttendance: Record<
          number,
          string
        > = {};

        data.forEach((student: Student) => {
          initialAttendance[student.id] = "Present";
        });

        setAttendance(initialAttendance);

      } catch (err: any) {
        console.error(
          "FAILED TO LOAD STUDENTS:",
          err
        );

        console.error(
          "STATUS:",
          err.response?.status
        );

        console.error(
          "SERVER RESPONSE:",
          err.response?.data
        );

        setError(
          err.response?.data?.message ||
          "Failed to load students."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [classId, unitId]);

  // ==========================================
  // CHANGE ATTENDANCE
  // ==========================================
  const changeAttendance = (
    studentId: number,
    status: string
  ) => {
    setAttendance((previous) => ({
      ...previous,
      [studentId]: status,
    }));
  };

  // ==========================================
  // SAVE ATTENDANCE
  // ==========================================
  const saveAttendance = async () => {
    if (!classId || !unitId) {
      setError(
        "Class or unit information is missing."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      // Get logged-in lecturer
      const storedUser =
        localStorage.getItem("user");

      if (!storedUser) {
        setError(
          "Lecturer session not found. Please login again."
        );
        return;
      }

      const user = JSON.parse(storedUser);

      if (!user.id) {
        setError(
          "Lecturer ID is missing. Please login again."
        );
        return;
      }

      // Prepare attendance records
      const records = students.map((student) => ({
        student_id: student.id,
        status:
          attendance[student.id] || "Present",
      }));

      console.log("=================================");
      console.log("SAVING ATTENDANCE");
      console.log("CLASS ID:", classId);
      console.log("UNIT ID:", unitId);
      console.log("LECTURER ID:", user.id);
      console.log("RECORDS:", records);
      console.log("=================================");

      const res = await axios.post(
        "http://localhost:5173/api/attendance",
        {
          class_id: Number(classId),
          unit_id: Number(unitId),
          lecturer_id: Number(user.id),
          records,
        }
      );

      console.log(
        "ATTENDANCE SAVE RESPONSE:",
        res.data
      );

      if (res.data?.success) {
        alert(
          "Attendance saved successfully."
        );
      } else {
        setError(
          res.data?.message ||
          "Failed to save attendance."
        );
      }

    } catch (err: any) {
      console.error(
        "SAVE ATTENDANCE ERROR:",
        err
      );

      console.error(
        "STATUS:",
        err.response?.status
      );

      console.error(
        "SERVER RESPONSE:",
        err.response?.data
      );

      setError(
        err.response?.data?.message ||
        "Failed to save attendance."
      );

    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================
  if (loading) {
    return (
      <div className="p-8">

        <h1 className="text-3xl font-bold">
          Take Attendance
        </h1>

        <p className="mt-4 text-gray-500">
          Loading students...
        </p>

      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================
  return (
    <div className="p-8">

      {/* HEADER */}
      <div className="mb-6">

        <h1 className="text-3xl font-bold text-gray-800">
          Take Attendance
        </h1>

        <p className="text-gray-500 mt-2">
          Mark attendance for this class.
        </p>

      </div>

      {/* CLASS / UNIT INFORMATION */}
      <div className="bg-gray-50 border rounded-lg p-4 mb-6">

        <div className="flex gap-8">

          <div>
            <p className="text-sm text-gray-500">
              Class
            </p>

            <p className="font-semibold">
              {classId}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Unit
            </p>

            <p className="font-semibold">
              {unitId}
            </p>
          </div>

        </div>

      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-100 border border-red-300 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* STUDENTS TABLE */}
      <div className="bg-white rounded-xl shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>

              <th className="text-left p-4">
                #
              </th>

              <th className="text-left p-4">
                Admission No.
              </th>

              <th className="text-left p-4">
                Student Name
              </th>

              <th className="text-left p-4">
                Stream
              </th>

              <th className="text-center p-4">
                Attendance
              </th>

            </tr>

          </thead>

          <tbody>

            {students.map(
              (student, index) => (

                <tr
                  key={student.id}
                  className="border-t hover:bg-gray-50"
                >

                  {/* NUMBER */}
                  <td className="p-4">
                    {index + 1}
                  </td>

                  {/* ADMISSION */}
                  <td className="p-4 font-medium">
                    {student.admission_number}
                  </td>

                  {/* NAME */}
                  <td className="p-4 font-semibold">
                    {student.full_name}
                  </td>

                  {/* STREAM */}
                  <td className="p-4">
                    {student.stream || "-"}
                  </td>

                  {/* ATTENDANCE */}
                  <td className="p-4">

                    <div className="flex justify-center gap-2">

                      {/* PRESENT */}
                      <button
                        type="button"
                        onClick={() =>
                          changeAttendance(
                            student.id,
                            "Present"
                          )
                        }
                        className={`px-4 py-2 rounded-lg ${
                          attendance[
                            student.id
                          ] === "Present"
                            ? "bg-green-600 text-white"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        Present
                      </button>

                      {/* ABSENT */}
                      <button
                        type="button"
                        onClick={() =>
                          changeAttendance(
                            student.id,
                            "Absent"
                          )
                        }
                        className={`px-4 py-2 rounded-lg ${
                          attendance[
                            student.id
                          ] === "Absent"
                            ? "bg-red-600 text-white"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        Absent
                      </button>

                    </div>

                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

        {/* NO STUDENTS */}
        {students.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            No students found for this class.
          </div>
        )}

      </div>

      {/* SAVE BUTTON */}
      {students.length > 0 && (

        <div className="flex justify-end mt-6">

          <button
            type="button"
            onClick={saveAttendance}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold"
          >
            {saving
              ? "Saving..."
              : "Save Attendance"}
          </button>

        </div>

      )}

    </div>
  );
}
