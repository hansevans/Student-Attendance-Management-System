import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { FaBook, FaArrowLeft } from "react-icons/fa";

interface Unit {
  id: number;
  unit_code: string;
  unit_name: string;
}

const ClassUnits: React.FC = () => {
  const { classId } = useParams();
  const navigate = useNavigate();

  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUnits = async () => {
      try {
        setLoading(true);
        setError("");

        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
          setError("Lecturer is not logged in.");
          return;
        }

        const user = JSON.parse(storedUser);

        const response = await axios.get(
          `http://192.168.88.66.5000/api/lecturers/${user.id}/assignments`
        );

        const assignments = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        // Only show units assigned to this lecturer
        // for the selected class.
        const classUnits = assignments
          .filter(
            (item: any) =>
              Number(item.class_id) === Number(classId)
          )
          .map((item: any) => ({
            id: item.unit_id,
            unit_code: item.unit_code,
            unit_name: item.unit_name,
          }));

        // Remove duplicate units
        const uniqueUnits = classUnits.filter(
          (unit: Unit, index: number, array: Unit[]) =>
            array.findIndex(
              (u) => u.id === unit.id
            ) === index
        );

        setUnits(uniqueUnits);

      } catch (error) {
        console.error("FAILED TO LOAD CLASS UNITS:", error);
        setError("Failed to load units.");
      } finally {
        setLoading(false);
      }
    };

    loadUnits();
  }, [classId]);

  return (
    <div className="p-8">

      {/* Header */}
      <div className="flex items-center gap-4 mb-8">

        <button
          onClick={() => navigate("/lecturer/classes")}
          className="bg-gray-200 hover:bg-gray-300 p-3 rounded-lg"
        >
          <FaArrowLeft />
        </button>

        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Class Units
          </h1>

          <p className="text-gray-500 mt-1">
            Select a unit to view attendance history.
          </p>
        </div>

      </div>

      {/* Loading */}
      {loading && (
        <div className="bg-white rounded-xl shadow p-8">
          <p className="text-gray-500">
            Loading units...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* No Units */}
      {!loading &&
        !error &&
        units.length === 0 && (
          <div className="bg-white rounded-xl shadow p-8 text-center">

            <FaBook className="mx-auto text-5xl text-gray-300 mb-4" />

            <h2 className="text-xl font-semibold text-gray-700">
              No Units Assigned
            </h2>

            <p className="text-gray-500 mt-2">
              No units have been assigned to you for this class.
            </p>

          </div>
        )}

      {/* Units */}
      {!loading && units.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {units.map((unit) => (

            <div
              key={unit.id}
              className="bg-white rounded-xl shadow-md border border-gray-200 p-6"
            >

              <div className="flex items-center gap-4 mb-5">

                <div className="bg-blue-100 p-4 rounded-lg">
                  <FaBook className="text-blue-600 text-2xl" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    {unit.unit_code}
                  </h2>

                  <p className="text-gray-500">
                    Unit
                  </p>
                </div>

              </div>

              <p className="text-gray-700 font-medium mb-6">
                {unit.unit_name}
              </p>

              <button
                onClick={() =>
                  navigate(
                    `/lecturer/classes/${classId}/units/${unit.id}/attendance`
                  )
                }
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
              >
                View Attendance
              </button>

            </div>

          ))}

        </div>
      )}

    </div>
  );
};

export default ClassUnits;
