import { useState } from "react";
import api from "../services/api";

interface AddLecturerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

const AddLecturerModal = ({
  
  onClose,
  onSuccess,
}: AddLecturerModalProps) => {
  
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [setupLink, setSetupLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim()) {
      alert("Please enter the lecturer's full name and email.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/lecturers", {
        full_name: fullName.trim(),
        email: email.trim(),
      });

      if (response.data.success) {
        setSetupLink(response.data.setupLink || "");
        setCreated(true);

        // Refresh lecturer list
        onSuccess();
      }
    } catch (error: any) {
      console.error("CREATE LECTURER ERROR:", error);

      alert(
        error.response?.data?.message ||
          "Failed to create lecturer."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = async () => {
    if (!setupLink) return;

    try {
      await navigator.clipboard.writeText(setupLink);
      alert("Password setup link copied.");
    } catch (error) {
      console.error("COPY ERROR:", error);
      alert("Could not copy the link.");
    }
  };

  const handleDone = () => {
    setFullName("");
    setEmail("");
    setSetupLink("");
    setCreated(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">

      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">

        {/* HEADER */}
        <div className="mb-6 flex items-center justify-between">

          <h2 className="text-xl font-semibold">
            {created ? "Lecturer Created" : "Add Lecturer"}
          </h2>

          <button
            type="button"
            onClick={handleDone}
            className="text-2xl text-gray-500 hover:text-gray-800"
          >
            ×
          </button>

        </div>

        {!created ? (

          /* =========================
             CREATE LECTURER FORM
             ========================= */

          <form onSubmit={handleSubmit}>

            {/* FULL NAME */}
            <div className="mb-4">

              <label className="mb-1 block text-sm font-medium">
                Full Name
              </label>

              <input
                type="text"
                value={fullName}
                onChange={(e) =>
                  setFullName(e.target.value)
                }
                placeholder="Enter lecturer full name"
                className="w-full rounded-md border border-gray-300 px-3 py-3 outline-none focus:border-blue-500"
                required
              />

            </div>

            {/* EMAIL */}
            <div className="mb-4">

              <label className="mb-1 block text-sm font-medium">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="Enter lecturer email"
                className="w-full rounded-md border border-gray-300 px-3 py-3 outline-none focus:border-blue-500"
                required
              />

            </div>

            {/* INFORMATION */}
            <div className="mb-6 rounded-md bg-gray-50 p-4 text-sm text-gray-600">

              The lecturer will create their own password
              using the password setup link generated after
              registration.

            </div>

            {/* BUTTONS */}
            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={handleDone}
                disabled={loading}
                className="rounded-md border border-gray-300 px-5 py-2 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-md bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading
                  ? "Creating..."
                  : "Create Lecturer"}
              </button>

            </div>

          </form>

        ) : (

          /* =========================
             SUCCESS / SETUP LINK
             ========================= */

          <div>

            <div className="mb-5 rounded-md bg-green-50 p-4">

              <p className="font-semibold text-green-700">
                Lecturer created successfully.
              </p>

              <p className="mt-1 text-sm text-green-600">
                Send the password setup link to the lecturer.
              </p>

            </div>

            {/* SETUP LINK */}
            <label className="mb-2 block text-sm font-medium">
              Password Setup Link
            </label>

            <input
              type="text"
              value={setupLink}
              readOnly
              onFocus={(e) => e.target.select()}
              className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-3 text-sm"
            />

            {/* COPY */}
            <button
              type="button"
              onClick={handleCopyLink}
              className="mt-3 w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Copy Setup Link
            </button>

            {/* DONE */}
            <button
              type="button"
              onClick={handleDone}
              className="mt-3 w-full rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50"
            >
              Done
            </button>

          </div>

        )}

      </div>

    </div>
  );
};

export default AddLecturerModal;
