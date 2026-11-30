import { useEffect, useState } from "react";

const API_URL = "http://localhost:5173/api";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const PERIODS = [
  { start: "07:00:00", end: "09:00:00", label: "07:00 - 09:00" },
  { start: "09:00:00", end: "11:00:00", label: "09:00 - 11:00" },
  { start: "11:00:00", end: "13:00:00", label: "11:00 - 13:00" },
  { start: "13:00:00", end: "15:00:00", label: "13:00 - 15:00" },
  { start: "15:00:00", end: "17:00:00", label: "15:00 - 17:00" },
];

interface ClassItem {
  id: number;
  class_code: string;
  course_id: number;
  course_name: string;
  level: number;
  stream: string;
  academic_year: number;
  status: string;
}

interface TimetableEntry {
  id: number;
  class_id: number;
  unit_id: number;
  lecturer_id: number | null;
  day_of_week: string;
  start_time: string;
  end_time: string;
  room: string | null;
  academic_year: number;
  semester: string;
  status: string;
  class_code: string;
  unit_code: string;
  unit_name: string;
  lecturer_name: string | null;
}

interface TimetableOption {
  assignment_id: number;
  class_id: number;
  class_code: string;
  stream: string;
  academic_year: number;
  unit_id: number;
  unit_code: string;
  unit_name: string;
  lecturer_id: number | null;
  lecturer_name: string | null;
}

interface Period {
  start: string;
  end: string;
  label: string;
}

export default function Timetable() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<number | "">("");

  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [options, setOptions] = useState<TimetableOption[]>([]);

  const [loadingClasses, setLoadingClasses] = useState(false);
  const [loadingTimetable, setLoadingTimetable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState<Period | null>(null);

  const [unitId, setUnitId] = useState("");
  const [room, setRoom] = useState("");
  const [semester, setSemester] = useState("Semester 1");

  const selectedClass =
    classes.find((item) => item.id === selectedClassId) || null;

  const selectedOption =
    options.find((item) => item.unit_id === Number(unitId)) || null;

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId === "") {
      setTimetable([]);
      setOptions([]);
      return;
    }

    loadClassData(selectedClassId);
  }, [selectedClassId]);

  async function loadClasses() {
    try {
      setLoadingClasses(true);
      setError("");

      const response = await fetch(`${API_URL}/classes`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load classes.");
      }

      const activeClasses = (result.data || []).filter(
        (item: ClassItem) => item.status === "Active"
      );

      setClasses(activeClasses);

      if (activeClasses.length > 0) {
        setSelectedClassId(activeClasses[0].id);
      }
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error ? err.message : "Failed to load classes."
      );
    } finally {
      setLoadingClasses(false);
    }
  }

  async function loadClassData(classId: number) {
    try {
      setLoadingTimetable(true);
      setError("");

      const timetableResponse = await fetch(
        `${API_URL}/classes/${classId}/timetable`
      );

      const optionsResponse = await fetch(
        `${API_URL}/classes/${classId}/timetable-options`
      );

      const timetableResult = await timetableResponse.json();
      const optionsResult = await optionsResponse.json();

      if (!timetableResponse.ok || !timetableResult.success) {
        throw new Error(
          timetableResult.message || "Failed to load timetable."
        );
      }

      if (!optionsResponse.ok || !optionsResult.success) {
        throw new Error(
          optionsResult.message || "Failed to load assigned units."
        );
      }

      setTimetable(timetableResult.data || []);
      setOptions(optionsResult.data || []);
    } catch (err) {
      console.error(err);

      setTimetable([]);
      setOptions([]);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load timetable data."
      );
    } finally {
      setLoadingTimetable(false);
    }
  }

  function getEntry(day: string, period: Period) {
    return timetable.find(
      (entry) =>
        entry.day_of_week === day &&
        entry.start_time.substring(0, 8) === period.start &&
        entry.end_time.substring(0, 8) === period.end
    );
  }

  function openModal(day: string, period: Period) {
    const existingEntry = getEntry(day, period);

    if (existingEntry) {
      return;
    }

    setError("");
    setSuccess("");

    setSelectedDay(day);
    setSelectedPeriod(period);
    setUnitId("");
    setRoom("");
    setSemester("Semester 1");

    setShowModal(true);
  }

  function closeModal() {
    if (saving) {
      return;
    }

    setShowModal(false);
    setSelectedDay("");
    setSelectedPeriod(null);
    setUnitId("");
    setRoom("");
  }

  async function saveTimetable() {
    if (selectedClassId === "") {
      setError("Please select a class.");
      return;
    }

    if (!selectedPeriod) {
      setError("Please select a period.");
      return;
    }

    if (!unitId) {
      setError("Please select a unit.");
      return;
    }

    if (!selectedOption) {
      setError("The selected unit assignment was not found.");
      return;
    }

    if (!selectedClass) {
      setError("Class information was not found.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/classes/${selectedClassId}/timetable`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            unit_id: selectedOption.unit_id,
            lecturer_id: selectedOption.lecturer_id,
            day_of_week: selectedDay,
            start_time: selectedPeriod.start,
            end_time: selectedPeriod.end,
            room: room.trim() || null,
            academic_year: selectedClass.academic_year,
            semester: semester,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save timetable entry."
        );
      }

      setShowModal(false);
      setUnitId("");
      setRoom("");

      await loadClassData(selectedClassId);

      setSuccess("Timetable entry saved successfully.");
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save timetable entry."
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeTimetable(entry: TimetableEntry) {
    if (selectedClassId === "") {
      return;
    }

    const confirmed = window.confirm(
      `Remove ${entry.unit_code} from ${entry.day_of_week} ${formatTime(
        entry.start_time
      )} - ${formatTime(entry.end_time)}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(entry.id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/classes/${selectedClassId}/timetable/${entry.id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to remove timetable entry."
        );
      }

      await loadClassData(selectedClassId);

      setSuccess("Timetable entry removed successfully.");
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove timetable entry."
      );
    } finally {
      setDeleting(null);
    }
  }

  function formatTime(time: string) {
    return time.substring(0, 5);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* HEADER */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Timetable Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Create and manage the weekly timetable for each class.
          </p>
        </div>

        <div className="w-full md:w-96">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Select Class
          </label>

          <select
            value={selectedClassId}
            onChange={(event) => {
              const value = event.target.value;

              setSelectedClassId(value ? Number(value) : "");
            }}
            disabled={loadingClasses}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
          >
            <option value="">
              {loadingClasses ? "Loading classes..." : "Select class"}
            </option>

            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.class_code} — Stream {item.stream}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* SUCCESS */}
      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* CLASS DETAILS */}
      {selectedClass && (
        <div className="mb-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            {selectedClass.class_code} — Stream {selectedClass.stream}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {selectedClass.course_name} • Level {selectedClass.level} •
            Academic Year {selectedClass.academic_year}
          </p>

          <p className="mt-2 text-sm font-medium text-blue-600">
            {options.length} assigned unit
            {options.length === 1 ? "" : "s"}
          </p>
        </div>
      )}

      {/* LOADING */}
      {loadingTimetable && (
        <div className="mb-4 rounded-lg bg-white p-6 text-center text-sm text-gray-500 shadow-sm">
          Loading timetable...
        </div>
      )}

      {/* NO CLASS */}
      {!selectedClassId && !loadingClasses && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-gray-700">
            Select a class
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Select a class above to manage its timetable.
          </p>
        </div>
      )}

      {/* DESKTOP TIMETABLE */}
      {selectedClassId && !loadingTimetable && (
        <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm lg:block">
          <div className="min-w-[1100px]">
            {/* DAY HEADER */}
            <div className="grid grid-cols-[140px_repeat(6,minmax(150px,1fr))] border-b border-gray-200">
              <div className="bg-gray-100 p-4 text-sm font-bold text-gray-700">
                Time
              </div>

              {DAYS.map((day) => (
                <div
                  key={day}
                  className="border-l border-gray-200 bg-gray-100 p-4 text-center text-sm font-bold text-gray-700"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* PERIODS */}
            {PERIODS.map((period) => (
              <div
                key={period.start}
                className="grid grid-cols-[140px_repeat(6,minmax(150px,1fr))] border-b border-gray-200 last:border-b-0"
              >
                <div className="flex min-h-[140px] items-center justify-center bg-gray-50 p-3 text-center text-sm font-semibold text-gray-600">
                  {period.label}
                </div>

                {DAYS.map((day) => {
                  const entry = getEntry(day, period);

                  return (
                    <div
                      key={`${day}-${period.start}`}
                      className="min-h-[140px] border-l border-gray-200 p-2"
                    >
                      {entry ? (
                        <div className="relative h-full rounded-lg border border-blue-200 bg-blue-50 p-3">
                          <div className="pr-10">
                            <p className="text-sm font-bold text-blue-900">
                              {entry.unit_code}
                            </p>

                            <p className="mt-1 text-xs leading-4 text-gray-700">
                              {entry.unit_name}
                            </p>

                            <p className="mt-3 text-xs text-gray-600">
                              <span className="font-semibold">
                                Lecturer:
                              </span>{" "}
                              {entry.lecturer_name || "Not assigned"}
                            </p>

                            <p className="mt-1 text-xs text-gray-600">
                              <span className="font-semibold">
                                Venue:
                              </span>{" "}
                              {entry.room || "Not specified"}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeTimetable(entry)}
                            disabled={deleting === entry.id}
                            className="absolute right-2 top-2 rounded bg-red-100 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-200 disabled:opacity-50"
                          >
                            {deleting === entry.id ? "..." : "Delete"}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openModal(day, period)}
                          className="flex min-h-[124px] w-full items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm font-medium text-gray-400 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
                        >
                          + Add class
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MOBILE TIMETABLE */}
      {selectedClassId && !loadingTimetable && (
        <div className="space-y-4 lg:hidden">
          {DAYS.map((day) => (
            <div
              key={day}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="border-b border-gray-200 bg-gray-100 px-4 py-3">
                <h3 className="font-bold text-gray-800">{day}</h3>
              </div>

              {PERIODS.map((period) => {
                const entry = getEntry(day, period);

                return (
                  <div
                    key={`${day}-${period.start}`}
                    className="border-b border-gray-200 p-4 last:border-b-0"
                  >
                    <p className="mb-2 text-xs font-bold text-gray-500">
                      {period.label}
                    </p>

                    {entry ? (
                      <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-bold text-blue-900">
                              {entry.unit_code}
                            </p>

                            <p className="mt-1 text-sm text-gray-700">
                              {entry.unit_name}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeTimetable(entry)}
                            disabled={deleting === entry.id}
                            className="rounded bg-red-100 px-3 py-1 text-xs font-semibold text-red-600 disabled:opacity-50"
                          >
                            {deleting === entry.id ? "..." : "Delete"}
                          </button>
                        </div>

                        <div className="mt-3 text-xs text-gray-600">
                          <p>
                            <span className="font-semibold">
                              Lecturer:
                            </span>{" "}
                            {entry.lecturer_name || "Not assigned"}
                          </p>

                          <p className="mt-1">
                            <span className="font-semibold">Venue:</span>{" "}
                            {entry.room || "Not specified"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openModal(day, period)}
                        className="w-full rounded-lg border border-dashed border-gray-300 px-4 py-4 text-sm font-medium text-gray-400 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
                      >
                        + Add timetable entry
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* MODAL */}
      {showModal && selectedPeriod && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Add Timetable Entry
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {selectedClass?.class_code} — Stream{" "}
                  {selectedClass?.stream}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="text-2xl text-gray-400 hover:text-gray-700 disabled:opacity-50"
              >
                ×
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="space-y-4 p-5">
              {/* DAY */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Day
                </label>

                <div className="rounded-lg bg-gray-100 px-4 py-3 text-sm font-medium text-gray-800">
                  {selectedDay}
                </div>
              </div>

              {/* TIME */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Time
                </label>

                <div className="rounded-lg bg-gray-100 px-4 py-3 text-sm font-medium text-gray-800">
                  {selectedPeriod.label}
                </div>
              </div>

              {/* UNIT */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Unit
                </label>

                <select
                  value={unitId}
                  onChange={(event) => setUnitId(event.target.value)}
                  disabled={options.length === 0}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Select unit</option>

                  {options.map((option) => (
                    <option
                      key={option.assignment_id}
                      value={option.unit_id}
                    >
                      {option.unit_code} — {option.unit_name}
                    </option>
                  ))}
                </select>

                {options.length === 0 && (
                  <p className="mt-2 text-xs text-red-600">
                    No active units are assigned to this class.
                  </p>
                )}
              </div>

              {/* LECTURER */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Lecturer
                </label>

                <div className="rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-700">
                  {selectedOption?.lecturer_name ||
                    "Select a unit first"}
                </div>
              </div>

              {/* VENUE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Venue
                </label>

                <input
                  type="text"
                  value={room}
                  onChange={(event) => setRoom(event.target.value)}
                  maxLength={100}
                  placeholder="e.g. Electronics Lab"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* SEMESTER */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Semester
                </label>

                <select
                  value={semester}
                  onChange={(event) => setSemester(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="Semester 1">Semester 1</option>
                  <option value="Semester 2">Semester 2</option>
                </select>
              </div>

              {/* ACADEMIC YEAR */}
              {selectedClass && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Academic Year
                  </label>

                  <div className="rounded-lg bg-gray-100 px-4 py-3 text-sm font-medium text-gray-800">
                    {selectedClass.academic_year}
                  </div>
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}
            <div className="flex justify-end gap-3 border-t border-gray-200 px-5 py-4">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={saveTimetable}
                disabled={saving || !unitId || options.length === 0}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Timetable"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}