import { useEffect, useState } from "react";
import axios from "axios";
import { FaPlus, FaEdit, FaTrash, FaSearch } from "react-icons/fa";

import UnitModal from "../../components/units/UnitModal.tsx";
import type { Unit } from "../../types/unit";

const API = 'http://localhost:5173/api/units';

export default function Units() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [filteredUnits, setFilteredUnits] = useState<Unit[]>([]);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | undefined>();

  // =============================
  // Load Units
  // =============================
  const fetchUnits = async () => {
    try {
      const res = await axios.get(API);

      setUnits(res.data.units);
      setFilteredUnits(res.data.units);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, []);

  // =============================
  // Search
  // =============================
  useEffect(() => {
   const filtered = units.filter((unit) =>
  unit.unit_code.toLowerCase().includes(search.toLowerCase()) ||
  unit.unit_name.toLowerCase().includes(search.toLowerCase()) ||
  unit.course_name.toLowerCase().includes(search.toLowerCase())
);

    setFilteredUnits(filtered);
  }, [search, units]);

  // =============================
  // Save Unit
  // =============================
  const saveUnit = async (data: Omit<Unit, "id" | "course_name">) => {
    try {
      if (editingUnit) {
        await axios.put(`${API}/${editingUnit.id}`, data);
      } else {
        await axios.post(API, data);
      }

      fetchUnits();
      setShowModal(false);
      setEditingUnit(undefined);

    } catch (err) {
      console.error(err);
    }
  };

  // =============================
  // Delete Unit
  // =============================
  const deleteUnit = async (id: number) => {
    if (!window.confirm("Delete this unit?")) return;

    try {
      await axios.delete(`${API}/${id}`);
      fetchUnits();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Units Management</h1>

        <button
          onClick={() => {
            setEditingUnit(undefined);
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <FaPlus />
          Add Unit
        </button>
      </div>

      <div className="relative mb-6">
        <FaSearch className="absolute left-3 top-3 text-gray-400" />

        <input
          type="text"
          placeholder="Search unit..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg pl-10 pr-4 py-2 w-full"
        />
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">

        <table className="min-w-full">

          <tbody>
  {filteredUnits.map((unit) => (
    <tr key={unit.id} className="border-t hover:bg-gray-50">
      <td className="px-4 py-3">{unit.unit_code}</td>

      <td className="px-4 py-3">{unit.unit_name}</td>

      <td className="px-4 py-3">{unit.course_name}</td>

      <td className="px-4 py-3">
        Semester {unit.semester}
      </td>

      <td className="px-4 py-3">
        {unit.credit_hours}
      </td>

      <td className="px-4 py-3">
        <div className="flex justify-center gap-3">
          <button
            className="text-blue-600"
            onClick={() => {
              setEditingUnit(unit);
              setShowModal(true);
            }}
          >
            <FaEdit />
          </button>

          <button
            className="text-red-600"
            onClick={() => deleteUnit(unit.id)}
          >
            <FaTrash />
          </button>
        </div>
      </td>
    </tr>
  ))}

  {filteredUnits.length === 0 && (
    <tr>
      <td colSpan={6} className="text-center py-6">
        No units found.
      </td>
    </tr>
  )}
</tbody>

          <tbody>
            {filteredUnits.map((unit) => (
              <tr
                key={unit.id}
                className="border-t hover:bg-gray-50"
              >
                <td className="px-4 py-3">{unit.unit_code}</td>
                <td className="px-4 py-3">{unit.unit_name}</td>
                <td className="px-4 py-3">{unit.course_name}</td>
                <td className="px-4 py-3">{unit.semester}</td>
                <td className="px-4 py-3">{unit.credit_hours}</td>

                <td className="px-4 py-3">
                  <div className="flex justify-center gap-3">

                    <button
                      className="text-blue-600"
                      onClick={() => {
                        setEditingUnit(unit);
                        setShowModal(true);
                      }}
                    >
                      <FaEdit />
                    </button>

                    <button
                      className="text-red-600"
                      onClick={() => deleteUnit(unit.id)}
                    >
                      <FaTrash />
                    </button>

                  </div>
                </td>
              </tr>
            ))}

            {filteredUnits.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="text-center py-8 text-gray-500"
                >
                  No units found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      <UnitModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingUnit(undefined);
        }}
        initialData={editingUnit}
        onSubmit={saveUnit}
      />

    </div>
  );
}
