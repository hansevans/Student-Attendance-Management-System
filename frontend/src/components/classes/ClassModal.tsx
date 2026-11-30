import ClassForm from "./ClassForm";
import type { StudentClass } from "../../types/studentClass";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<StudentClass, "id">) => void;
  initialData?: StudentClass;
}

export default function ClassModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6">

        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold">
            {initialData ? "Edit Class" : "Add Class"}
          </h2>

          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 text-2xl"
          >
            ×
          </button>
        </div>

        <ClassForm
          initialData={initialData}
          onSubmit={(data) => {
            onSubmit(data);
            onClose();
          }}
        />

      </div>
    </div>
  );
}
