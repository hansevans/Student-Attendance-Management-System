import { useParams } from "react-router-dom";

export default function Attendance() {
  const { classId } = useParams<{ classId: string }>();

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-600">
        Attendance Register
      </h1>

      <div className="mt-6 p-4 border rounded-lg bg-gray-50">
        <p className="text-gray-600">
          Class ID
        </p>

        <p className="text-xl font-semibold">
          {classId || "No class selected"}
        </p>
      </div>
    </div>
  );
}
