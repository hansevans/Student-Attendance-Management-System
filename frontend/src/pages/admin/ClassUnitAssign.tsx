import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft, FaSave } from "react-icons/fa";

interface Unit {
  id: number;
  unit_code: string;
  unit_name: string;
  semester: number;
  credit_hours: number;
  lecturer_id: number | null;
  lecturer_name: string | null;
  assignment_id: number | null;
  assignment_status: string | null;
}

interface Lecturer {
  id: number;
  full_name: string;
  email: string;
  role: string;
}

export default function ClassUnitAssign() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const selectedUnitId = searchParams.get("unit_id");

  const [unit, setUnit] = useState<Unit | null>(null);
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [lecturerId, setLecturerId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      if (!id) {
        setError("Class ID is missing.");
        setLoading(false);
        return;
      }

      if (!selectedUnitId) {
        setError("No unit was selected.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [unitsResponse, lecturersResponse] =
          await Promise.all([
            axios.get(
  `http://localhost:5173/api/classes/${id}/units`
),

           axios.get(
  "http://localhost:5173/api/lecturers"
)
          ]);

        console.log(
          "CLASS UNITS:",
          unitsResponse.data
        );

        console.log(
          "LECTURERS:",
          lecturersResponse.data
        );

        // ------------------------------------------
        // FIND SELECTED UNIT
        // ------------------------------------------

        if (
          !unitsResponse.data?.success ||
          !Array.isArray(unitsResponse.data.data)
        ) {
          setError("Failed to load class units.");
          return;
        }

        const selectedUnit = unitsResponse.data.data.find(
          (item: Unit) =>
            Number(item.id) === Number(selectedUnitId)
        );

        if (!selectedUnit) {
          setError("Selected unit was not found.");
          return;
        }

        if (selectedUnit.lecturer_id) {
          setError(
            "This unit already has a lecturer assigned."
          );
          return;
        }

        setUnit(selectedUnit);

        // ------------------------------------------
        // LOAD LECTURERS
        // ------------------------------------------

        let lecturerData: Lecturer[] = [];

        if (Array.isArray(lecturersResponse.data)) {
          lecturerData = lecturersResponse.data;
        } else if (
          lecturersResponse.data?.success &&
          Array.isArray(lecturersResponse.data.data)
        ) {
          lecturerData = lecturersResponse.data.data;
        }

        setLecturers(lecturerData);

        if (lecturerData.length === 0) {
          setError(
            "No lecturers were found. Check that lecturers have role = 'lecturer' in the users table."
          );
        }
      } catch (err: any) {
        console.error(
          "LOAD ASSIGNMENT DATA ERROR:",
          err
        );

        console.error(
          "SERVER RESPONSE:",
          err.response?.data
        );

        setError(
          err.response?.data?.message ||
            "Failed to load assignment data."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, selectedUnitId]);

  // ------------------------------------------
  // ASSIGN LECTURER
  // ------------------------------------------

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!id) {
      setError("Class ID is missing.");
      return;
    }

    if (!unit) {
      setError("Unit is missing.");
      return;
    }

    if (!lecturerId) {
      setError("Please select a lecturer.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const data = {
        class_id: Number(id),
        unit_id: Number(unit.id),
        lecturer_id: Number(lecturerId),
      };

      console.log("ASSIGNING LECTURER:", data);

      const response = await axios.post(
        "http://localhost:5173/api/assignments",
        data
      );

      console.log(
        "ASSIGNMENT RESPONSE:",
        response.data
      );

      alert("Lecturer assigned successfully.");

      navigate(`/classes/${id}/units`);
    } catch (err: any) {
      console.error(
        "ASSIGN LECTURER ERROR:",
        err
      );

      console.error(
        "SERVER RESPONSE:",
        err.response?.data
      );

      setError(
        err.response?.data?.message ||
          "Failed to assign lecturer."
      );
    } finally {
      setSaving(false);
    }
  };

  // ------------------------------------------
  // LOADING
  // ------------------------------------------

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-4xl font-bold text-gray-800">
          Assign Lecturer
        </h1>

        <p className="mt-4 text-gray-500">
          Loading...
        </p>
      </div>
    );
  }

  // ------------------------------------------
  // PAGE
  // ------------------------------------------

  return (
    <div className="p-8">

      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-800">
            Assign Lecturer
          </h1>

          <p className="text-gray-500 text-lg mt-2">
            Assign a lecturer to this unit.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate(`/classes/${id}/units`)
          }
          className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-3 rounded-lg flex items-center gap-2"
        >
          <FaArrowLeft />
          Back to Class Units
        </button>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 px-5 py-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {unit && (
        <div className="bg-white rounded-xl shadow p-8 max-w-2xl">

          <form onSubmit={handleSubmit}>

            {/* SELECTED UNIT */}
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">
                Unit
              </label>

              <div className="border border-gray-300 rounded-lg px-4 py-4 bg-gray-50">
                <p className="font-semibold text-lg text-gray-800">
                  {unit.unit_code} - {unit.unit_name}
                </p>

                <p className="text-gray-500 mt-1">
                  Semester {unit.semester}
                </p>
              </div>
            </div>

            {/* LECTURER */}
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">
                Select Lecturer
              </label>

              <select
                value={lecturerId}
                onChange={(e) =>
                  setLecturerId(e.target.value)
                }
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">
                  -- Select Lecturer --
                </option>

                {lecturers.map((lecturer) => (
                  <option
                    key={lecturer.id}
                    value={lecturer.id}
                  >
                    {lecturer.full_name} - {lecturer.email}
                  </option>
                ))}
              </select>

              {lecturers.length === 0 && (
                <p className="text-red-600 text-sm mt-2">
                  No lecturers available.
                </p>
              )}
            </div>

            {/* SAVE */}
            <button
              type="submit"
              disabled={
                saving || lecturers.length === 0
              }
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg flex items-center gap-2"
            >
              <FaSave />

              {saving
                ? "Assigning..."
                : "Assign Lecturer"}
            </button>

          </form>
        </div>
      )}
    </div>
  );
}
