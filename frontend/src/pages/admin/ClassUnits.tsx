import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  FaArrowLeft,
  FaPlus,
  FaTrash,
} from "react-icons/fa";

interface ClassUnit {
  id: number;
  assignment_id: number | null;
  unit_code: string;
  unit_name: string;
  semester: number;
  credit_hours: number;
  lecturer_id: number | null;
  lecturer_name: string | null;
  assignment_status: string | null;
}

export default function ClassUnits() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [units, setUnits] = useState<ClassUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD CLASS UNITS
  // ==========================================

  const fetchUnits = async () => {
    if (!id) {
      setError("Class ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

const response = await axios.get(
  `http://localhost:5173/api/classes/${id}/units`
);
console.log("CLASS UNITS:", response.data);

if (
  response.data.success &&
  Array.isArray(response.data.data)
) {
  setUnits(response.data.data);
} else {
  setUnits([]);
  setError("Failed to load class units.");
}
    } catch (error: any) {
      console.error("LOAD CLASS UNITS ERROR:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load class units."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, [id]);

  // ==========================================
  // ASSIGN LECTURER
  // ==========================================

  const handleAssignLecturer = (unitId: number) => {
    if (!id) return;

    navigate(
      `/classes/${id}/units/assign?unit_id=${unitId}`
    );
  };

  // ==========================================
  // REMOVE LECTURER
  // ==========================================

  const handleRemoveLecturer = async (
    assignmentId: number,
    unitName: string
  ) => {
    const confirmed = window.confirm(
      `Remove lecturer assignment from ${unitName}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await axios.delete(
        'http://http://http://localhost:5173/api/assignments/${assignmentId}'
      );

      await fetchUnits();

    } catch (error: any) {
      console.error(
        "REMOVE LECTURER ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to remove lecturer assignment."
      );
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-4xl font-bold text-gray-800">
          Class Units
        </h1>

        <p className="mt-4 text-gray-500">
          Loading units...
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

      <div className="flex justify-between items-start mb-8">

        <div>
          <h1 className="text-4xl font-bold text-gray-800">
            Class Units
          </h1>

          <p className="text-gray-500 text-lg mt-2">
            Manage units and lecturers assigned to this class.
          </p>
        </div>

        <button
          onClick={() => navigate(`/classes/${id}`)}
          className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-3 rounded-lg flex items-center gap-2"
        >
          <FaArrowLeft />
          Back to Class
        </button>

      </div>

      {/* ERROR */}

      {error && (
        <div className="bg-red-100 text-red-700 px-5 py-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* TABLE */}

      <div className="bg-white rounded-xl shadow overflow-hidden">

        <table className="w-full">

          <thead>
            <tr className="border-b bg-gray-50">

              <th className="px-6 py-5 text-left">
                #
              </th>

              <th className="px-6 py-5 text-left">
                Unit Code
              </th>

              <th className="px-6 py-5 text-left">
                Unit Name
              </th>

              <th className="px-6 py-5 text-left">
                Semester
              </th>

              <th className="px-6 py-5 text-left">
                Lecturer
              </th>

              <th className="px-6 py-5 text-left">
                Status
              </th>

              <th className="px-6 py-5 text-center">
                Action
              </th>

            </tr>
          </thead>

          <tbody>

            {units.map((unit, index) => (

              <tr
                key={unit.id}
                className="border-b hover:bg-gray-50"
              >

                {/* NUMBER */}

                <td className="px-6 py-5">
                  {index + 1}
                </td>

                {/* UNIT CODE */}

                <td className="px-6 py-5 font-semibold">
                  {unit.unit_code}
                </td>

                {/* UNIT NAME */}

                <td className="px-6 py-5">
                  {unit.unit_name}
                </td>

                {/* SEMESTER */}

                <td className="px-6 py-5">
                  {unit.semester
                    ? `Semester ${unit.semester}`
                    : "Semester"}
                </td>

                {/* LECTURER */}

                <td className="px-6 py-5">

                  {unit.lecturer_name ? (
                    <div>
                      <p className="font-semibold">
                        {unit.lecturer_name}
                      </p>

                      <p className="text-sm text-gray-500">
                        Lecturer
                      </p>
                    </div>
                  ) : (
                    <span className="text-gray-400">
                      Not assigned
                    </span>
                  )}

                </td>

                {/* STATUS */}

                <td className="px-6 py-5">

                  {unit.assignment_status === "Active" ? (
                    <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full">
                      Active
                    </span>
                  ) : (
                    <span className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full">
                      Unassigned
                    </span>
                  )}

                </td>

                {/* ACTION */}

                <td className="px-6 py-5 text-center">

                  {!unit.lecturer_id ? (

                    <button
                      onClick={() =>
                        handleAssignLecturer(unit.id)
                      }
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto"
                    >
                      <FaPlus />
                      Assign Lecturer
                    </button>

                  ) : (

                    <button
                      onClick={() => {
                        if (!unit.assignment_id) {
                          alert(
                            "Assignment ID is missing."
                          );
                          return;
                        }

                        handleRemoveLecturer(
                          unit.assignment_id,
                          unit.unit_name
                        );
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto"
                    >
                      <FaTrash />
                      Remove Lecturer
                    </button>

                  )}

                </td>

              </tr>

            ))}

            {units.length === 0 && (

              <tr>
                <td
                  colSpan={7}
                  className="text-center py-10 text-gray-500"
                >
                  No units found for this class.
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}
