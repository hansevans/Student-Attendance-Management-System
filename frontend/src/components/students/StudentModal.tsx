import StudentForm from "./StudentForm";
import type { Student } from "../../types/student";

type StudentModalProps = {
  isOpen: boolean;
  student?: Student | null;
  onClose: () => void;
  onSave: (student: Student) => void;
};

export default function StudentModal({
  isOpen,
  student,
  onClose,
  onSave,
}: StudentModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">

        <div className="flex justify-between items-center border-b p-5">
          <h2 className="text-2xl font-bold">
            {student ? "Edit Student" : "Register Student"}
          </h2>

          <button
            onClick={onClose}
            className="text-3xl text-gray-500 hover:text-red-600"
          >
            &times;
          </button>
        </div>

        <div className="p-6">
          <StudentForm
            student={student}
            onSave={onSave}
            onCancel={onClose}
          />
        </div>

      </div>
    </div>
  );
}
