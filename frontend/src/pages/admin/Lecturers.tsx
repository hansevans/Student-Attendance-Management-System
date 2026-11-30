import { useEffect, useState } from "react";
import api from "../../services/api";
import AddLecturerModal from "../../components/AddLecturerModal";
import EditLecturerModal from "../../components/EditLecturerModal";
import type { Lecturer } from "../../types/lecturer";


export default function Lecturers() {
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLecturer, setSelectedLecturer] = useState<Lecturer | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const fetchLecturers = async () => {
    try {
      const res = await api.get("/lecturers");
      setLecturers(res.data.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load lecturers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLecturers();
  }, []);

  const deleteLecturer = async (id: number) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this lecturer?"
  );

  if (!confirmDelete) return;

  try {
    await api.delete(`/lecturers/${id}`);

    alert("Lecturer deleted successfully.");

    fetchLecturers();
  } catch (error) {
    console.error(error);
    alert("Failed to delete lecturer.");
  }
};

  return (
    <div className="p-6">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Lecturers
        </h1>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Add Lecturer
        </button>
      </div>
      <div className="mb-6">
  <input
    type="text"
    placeholder="Search by name or email..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
  />
</div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="w-full border border-gray-300">

          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Full Name</th>
              <th className="border p-3">Email</th>
              <th className="border p-3">Role</th>
              <th className="border p-3">Actions</th>
            </tr>
          </thead>

          <tbody>

            {lecturers
  .filter((lecturer) => {
    const term = search.toLowerCase();

    return (
      lecturer.full_name.toLowerCase().includes(term) ||
      lecturer.email.toLowerCase().includes(term)
    );
  })
  .map((lecturer) => (
              <tr key={lecturer.id}>
                <td className="border p-3">{lecturer.id}</td>
                <td className="border p-3">{lecturer.full_name}</td>
                <td className="border p-3">{lecturer.email}</td>
               <td className="border p-3">{lecturer.role}</td>

 <td className="border p-3">
  <div className="flex gap-2 justify-center">
    <button
  onClick={() => {
    setSelectedLecturer(lecturer);
    setIsEditOpen(true);
  }}
  className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
>
  Edit
</button>

    <button
  onClick={() => deleteLecturer(lecturer.id)}
  className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
>
  Delete
</button>
  </div>
</td>
              </tr>
            ))}

            {lecturers.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center p-6">
                  No lecturers found.
                </td>
              </tr>
            )}

          </tbody>

        </table>
      )}

      {isModalOpen && (
  <AddLecturerModal
    isOpen={isModalOpen}
    onClose={() => setIsModalOpen(false)}
    onSuccess={fetchLecturers}
  />
)}
<EditLecturerModal
  isOpen={isEditOpen}
  lecturer={selectedLecturer}
  onClose={() => {
    setIsEditOpen(false);
    setSelectedLecturer(null);
  }}
  onSuccess={fetchLecturers}
/>
    </div>
  );
}
