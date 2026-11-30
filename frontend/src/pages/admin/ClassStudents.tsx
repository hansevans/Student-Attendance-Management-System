import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft, FaUsers } from "react-icons/fa";

interface Student {
  id: number;
  admission_number: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  class_name: string | null;
  stream: string | null;
  gender: string | null;
  status: string | null;
}

export default function ClassStudents() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // LOAD CLASS STUDENTS
  // =====================================

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      if (!id) {
        setError("Class ID is missing.");
        return;
      }

      const url =
  `http://localhost:5173/api/classes/${id}/students`;

      console.log("CLASS ID:", id);
      console.log("STUDENTS URL:", url);

      const res = await axios.get(url);

      console.log("STUDENTS RESPONSE:", res.data);

      if (
        res.data?.success &&
        Array.isArray(res.data.data)
      ) {
        setStudents(res.data.data);
      } else {
        setStudents([]);
        setError("Invalid response from server.");
      }

    } catch (error: any) {
      console.error(
        "FAILED TO LOAD CLASS STUDENTS:",
        error
      );

      console.error(
        "STATUS:",
        error.response?.status
      );

      console.error(
        "SERVER RESPONSE:",
        error.response?.data
      );

      setStudents([]);

      setError(
        error.response?.data?.message ||
        "Failed to load class students."
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // LOAD ON PAGE OPEN
  // =====================================

  useEffect(() => {
    if (id) {
      fetchStudents();
    }
  }, [id]);

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="p-8">

        <h1 className="text-3xl font-bold text-gray-800">
          Class Students
        </h1>

        <p className="mt-4 text-gray-500">
          Loading students...
        </p>

      </div>
    );
  }

  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="p-8">

      {/* ==============================
          HEADER
      ============================== */}

      <div className="flex justify-between items-start mb-8">

        <div>

          <div className="flex items-center gap-3">

            <FaUsers className="text-blue-600 text-3xl" />

            <h1 className="text-4xl font-bold text-gray-800">
              Class Students
            </h1>

          </div>

          <p className="text-gray-500 text-lg mt-2">
            Students enrolled in this class.
          </p>

        </div>

        <button
          type="button"
          onClick={() =>
            navigate(`/classes/${id}`)
          }
          className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-3 rounded-lg flex items-center gap-2"
        >
          <FaArrowLeft />
          Back to Class
        </button>

      </div>

      {/* ==============================
          ERROR
      ============================== */}

      {error && (
        <div className="bg-red-100 text-red-700 px-5 py-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* ==============================
          STUDENT COUNT
      ============================== */}

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6">

        <p className="text-gray-600">
          Total Students
        </p>

        <p className="text-3xl font-bold text-blue-600">
          {students.length}
        </p>

      </div>

      {/* ==============================
          STUDENTS TABLE
      ============================== */}

      <div className="bg-white rounded-xl shadow overflow-hidden">

        <table className="w-full">

          <thead>

            <tr className="border-b bg-gray-50">

              <th className="px-6 py-5 text-left">
                #
              </th>

              <th className="px-6 py-5 text-left">
                Admission Number
              </th>

              <th className="px-6 py-5 text-left">
                Student Name
              </th>

              <th className="px-6 py-5 text-left">
                Gender
              </th>

              <th className="px-6 py-5 text-left">
                Stream
              </th>

              <th className="px-6 py-5 text-left">
                Status
              </th>

            </tr>

          </thead>

          <tbody>

            {students.map((student, index) => (

              <tr
                key={student.id}
                className="border-b hover:bg-gray-50"
              >

                <td className="px-6 py-5">
                  {index + 1}
                </td>

                <td className="px-6 py-5 font-semibold">
                  {student.admission_number}
                </td>

                <td className="px-6 py-5">

                  {student.full_name ||
                    `${student.first_name || ""} ${student.last_name || ""}`.trim() ||
                    "No name"}

                </td>

                <td className="px-6 py-5">
                  {student.gender || "-"}
                </td>

                <td className="px-6 py-5">
                  {student.stream || "-"}
                </td>

                <td className="px-6 py-5">

                  <span
                    className={
                      student.status === "Active"
                        ? "bg-green-100 text-green-700 px-4 py-2 rounded-full"
                        : "bg-gray-100 text-gray-600 px-4 py-2 rounded-full"
                    }
                  >
                    {student.status || "Unknown"}
                  </span>

                </td>

              </tr>

            ))}

            {students.length === 0 && (

              <tr>

                <td
                  colSpan={6}
                  className="text-center py-10 text-gray-500"
                >
                  No students found for this class.
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}
