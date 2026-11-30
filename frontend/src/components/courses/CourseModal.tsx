import CourseForm, { type CourseFormData } from "./CourseForm";
import type { Course } from "../../types/course";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CourseFormData) => void;
  initialData?: Course;
}

export default function CourseModal({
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
            {initialData ? "Edit Course" : "Add Course"}
          </h2>

          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 text-2xl"
          >
            ×
          </button>
        </div>

       <CourseForm
  initialData={initialData}
  onSubmit={(data) => {
    console.log("Modal received:", data);

    onSubmit(data);
    onClose();
  }}
/>

      </div>
    </div>
  );
}
