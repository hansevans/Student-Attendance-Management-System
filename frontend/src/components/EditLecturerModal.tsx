import { useEffect, useState } from "react";
import api from "../services/api";
import type { Lecturer } from "../types/lecturer";

interface Props {
  isOpen: boolean;
  lecturer: Lecturer | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditLecturerModal({
  isOpen,
  lecturer,
  onClose,
  onSuccess,
}: Props) {
  const [full_name, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (lecturer) {
      setFullName(lecturer.full_name);
      setEmail(lecturer.email);
      setPassword("");
    }
  }, [lecturer]);

  if (!isOpen || !lecturer) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await api.put(`/lecturers/${lecturer.id}`, {
        full_name,
        email,
        password,
      });

      alert("Lecturer updated successfully.");

      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to update lecturer.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-lg p-6 shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Edit Lecturer</h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="text"
            value={full_name}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            className="w-full border p-2 rounded"
            required
          />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full border p-2 rounded"
            required
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New Password (leave blank to keep current)"
            className="w-full border p-2 rounded"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-400 text-white px-4 py-2 rounded"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Update
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
