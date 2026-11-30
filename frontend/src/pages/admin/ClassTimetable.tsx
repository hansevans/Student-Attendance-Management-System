
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

interface TimetableEntry {
  id: number;
  class_id: number;
  unit_id: number;
  lecturer_id: number | null;
  day_of_week: string;
  start_time: string;
  end_time: string;
  room: string | null;
  academic_year: string;
  semester: string | null;
  class_code: string;
  unit_code: string;
  unit_name: string;
  lecturer_name: string | null;
}

interface ClassInfo {
  id: number;
  class_code: string;
  academic_year: string;
}

interface TimetableOption {
  unit_id: number;
  unit_code: string;
  unit_name: string;
  lecturer_id: number;
  lecturer_name: string;
  semester?: string;
}

const API = "http://localhost:5173/api";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const periods = [
  { start: "07:00", end: "09:00" },
  { start: "09:00", end: "11:00" },
  { start: "11:00", end: "13:00" },
  { start: "13:00", end: "15:00" },
  { start: "15:00", end: "17:00" },
];

export default function ClassTimetable() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [options, setOptions] = useState<TimetableOption[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState("");
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [selectedPeriod, setSelectedPeriod] = useState("07:00");
  const [room, setRoom] = useState("");
  const [semester, setSemester] = useState("Semester 1");

  const fetchTimetable = async () => {
    if (!id) return;

    const response = await axios.get(
      `${API}/classes/${id}/timetable`
    );

    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to load timetable.");
    }

    setTimetable(response.data.data || []);
  };

  const fetchPageData = async () => {
    try {
      if (!id) {
        setError("Class ID is missing.");
        return;
      }

      setLoading(true);
      setError("");

      const [classResponse, timetableResponse, optionsResponse] =
        await Promise.all([
          axios.get(`${API}/classes/${id}`),
          axios.get(`${API}/classes/${id}/timetable`),
          axios.get(`${API}/classes/${id}/timetable-options`),
        ]);

      if (!classResponse.data.success) {
        throw new Error("Could not load class information.");
      }

      if (!timetableResponse.data.success) {
        throw new Error("Could not load timetable.");
      }

      if (!optionsResponse.data.success) {
        throw new Error(
          optionsResponse.data.message || "Could not load timetable options."
        );
      }

      setClassInfo(classResponse.data.data);
      setTimetable(timetableResponse.data.data || []);
      setOptions(optionsResponse.data.data || []);
    } catch (err: any) {
      console.error("TIMETABLE LOAD ERROR:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load timetable."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPageData();
  }, [id]);

  const formatTime = (time: string) => {
    if (!time) return "";

    const [hours, minutes] = time.substring(0, 5).split(":");
    const hour = Number(hours);
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;

    return `${displayHour}:${minutes} ${period}`;
  };

  const getEntry = (day: string, start: string, end: string) => {
    return timetable.find((entry) => {
      return (
        entry.day_of_week === day &&
        entry.start_time.substring(0, 5) === start &&
        entry.end_time.substring(0, 5) === end
      );
    });
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!id || !selectedUnit || !semester.trim()) {
      setError("Select a unit and enter the semester.");
      return;
    }

    const option = options.find(
      (item) => String(item.unit_id) === selectedUnit
    );

    if (!option) {
      setError("The selected unit assignment could not be found.");
      return;
    }

    const period = periods.find(
      (item) => item.start === selectedPeriod
    );

    if (!period) {
      setError("Select a valid lesson period.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await axios.post(
        `${API}/classes/${id}/timetable`,
        {
          unit_id: option.unit_id,
          lecturer_id: option.lecturer_id,
          day_of_week: selectedDay,
          start_time: period.start,
          end_time: period.end,
          room: room.trim() || null,
          academic_year: classInfo?.academic_year,
          semester: semester.trim(),
        }
      );

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Failed to create timetable entry."
        );
      }

      setSuccess("Timetable entry created successfully.");
      setShowForm(false);
      setSelectedUnit("");
      setRoom("");

      await fetchTimetable();
    } catch (err: any) {
      console.error("CREATE TIMETABLE ERROR:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to create timetable entry."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entryId: number) => {
    if (!id) return;

    if (!window.confirm("Are you sure you want to remove this timetable entry?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await axios.delete(
        `${API}/classes/${id}/timetable/${entryId}`
      );

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Failed to remove timetable entry."
        );
      }

      setSuccess("Timetable entry removed.");
      await fetchTimetable();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to remove timetable entry."
      );
    }
  };

  if (loading) {
    return <div className="p-8">Loading timetable...</div>;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <button
            type="button"
            onClick={() => navigate(`/classes/${id}`)}
            className="mb-4 text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Back to Class Dashboard
          </button>

          <h1 className="text-3xl md:text-5xl font-bold text-gray-900">
            {classInfo?.class_code || "Class"} Timetable
          </h1>

          <p className="text-gray-500 mt-2">
            Academic Year: {classInfo?.academic_year || "Not specified"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setSuccess("");
            setShowForm(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg"
        >
          + Add Timetable Entry
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-red-100 border border-red-300 text-red-700 rounded-lg p-4">
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && (
        <div className="mb-6 bg-green-100 border border-green-300 text-green-700 rounded-lg p-4">
          {success}
        </div>
      )}

      {!error && options.length === 0 && (
        <div className="mb-6 bg-yellow-50 border border-yellow-300 text-yellow-800 rounded-lg p-4">
          No units with assigned lecturers are available for this class.
          Assign units and lecturers under Class Management before scheduling lessons.
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-xl shadow-md border p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Create Timetable Entry
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-gray-500 hover:text-red-600 text-2xl"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleCreate} className="space-y-5">
            <div>
              <label className="block font-semibold mb-2">Unit and Lecturer</label>
              <select
                value={selectedUnit}
                onChange={(e) => {
                  const value = e.target.value;
                  setSelectedUnit(value);

                  const option = options.find(
                    (item) => String(item.unit_id) === value
                  );

                  if (option?.semester) {
                    setSemester(option.semester);
                  }
                }}
                required
                className="w-full border rounded-lg p-3"
              >
                <option value="">Select unit</option>
                {options.map((option) => (
                  <option key={option.unit_id} value={option.unit_id}>
                    {option.unit_code} - {option.unit_name} | {option.lecturer_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-2">Day</label>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="w-full border rounded-lg p-3"
              >
                {days.map((day) => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-2">Lesson Period</label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="w-full border rounded-lg p-3"
              >
                {periods.map((period) => (
                  <option key={period.start} value={period.start}>
                    {formatTime(period.start)} - {formatTime(period.end)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-2">Room</label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. Telecommunications Lab"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">Semester</label>
              <input
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                placeholder="e.g. Semester 1"
                required
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving || options.length === 0}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold px-6 py-3 rounded-lg"
              >
                {saving ? "Saving..." : "Save Timetable Entry"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {timetable.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md border p-10 text-center">
          <h2 className="text-2xl font-bold text-gray-700 mb-2">
            No Timetable Entries
          </h2>
          <p className="text-gray-500">
            No active timetable has been created for this class yet.
          </p>
          <p className="text-blue-600 mt-3 font-medium">
            Click Add Timetable Entry to schedule the first lesson.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-md border overflow-x-auto">
            <table className="w-full min-w-[1100px] border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-4 text-left font-bold text-gray-700 w-40">
                    Time
                  </th>

                  {days.map((day) => (
                    <th key={day} className="border p-4 text-center font-bold text-gray-700">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {periods.map((period) => (
                  <tr key={period.start}>
                    <td className="border p-4 font-semibold text-gray-700 align-top">
                      {formatTime(period.start)}
                      <br />
                      <span className="text-gray-400 text-sm">to</span>
                      <br />
                      {formatTime(period.end)}
                    </td>

                    {days.map((day) => {
                      const entry = getEntry(day, period.start, period.end);

                      return (
                        <td key={`${day}-${period.start}`} className="border p-3 align-top h-36">
                          {entry ? (
                            <div className="rounded-lg p-4 bg-blue-50 border border-blue-200 h-full">
                              <div className="font-bold text-blue-800">
                                {entry.unit_code}
                              </div>

                              <div className="font-semibold text-gray-800 mt-1">
                                {entry.unit_name}
                              </div>

                              <div className="text-sm text-gray-600 mt-3">
                                Lecturer: {entry.lecturer_name || "Not assigned"}
                              </div>

                              <div className="text-sm text-gray-600 mt-1">
                                Room: {entry.room || "Not specified"}
                              </div>

                              <button
                                type="button"
                                onClick={() => handleDelete(entry.id)}
                                className="text-red-600 hover:text-red-800 text-sm mt-3"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <div className="h-full flex items-center justify-center text-gray-300">
                              —
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 md:hidden space-y-4">
            <h2 className="text-2xl font-bold">Timetable Details</h2>

            {timetable.map((entry) => (
              <div key={entry.id} className="bg-white rounded-xl shadow border p-5">
                <p className="text-sm font-semibold text-blue-600">
                  {entry.day_of_week}
                </p>

                <h3 className="text-lg font-bold text-gray-900">
                  {entry.unit_code}
                </h3>

                <p className="text-gray-700">{entry.unit_name}</p>

                <p className="mt-3 text-sm text-gray-600">
                  {formatTime(entry.start_time)} – {formatTime(entry.end_time)}
                </p>

                <p className="text-sm text-gray-600">
                  Lecturer: {entry.lecturer_name || "Not assigned"}
                </p>

                <p className="text-sm text-gray-600">
                  Room: {entry.room || "Not specified"}
                </p>

                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  className="text-red-600 hover:text-red-800 text-sm mt-3"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
