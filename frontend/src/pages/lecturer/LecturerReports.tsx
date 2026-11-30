
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaFileAlt,
  FaUsers,
  FaCheckCircle,
  FaTimesCircle,
  FaDownload,
  FaCalendarAlt,
  FaClock,
} from "react-icons/fa";

interface Assignment {
  class_id: number;
  class_code: string;
  course_id: number | null;
  course_name: string | null;
  unit_id: number;
  unit_code: string;
  unit_name: string;
  student_count: number;
}

interface StudentReport {
  student_id: number;
  admission_number: string;
  full_name: string;
  stream: string | null;
  present: number;
  absent: number;
  total_classes: number;
  attendance_percentage: number;
}

interface ClassInfo {
  id: number;
  class_code: string;
  stream: string | null;
}

interface UnitInfo {
  id: number;
  unit_code: string;
  unit_name: string;
}

interface ReportSummary {
  total_students: number;
  total_sessions: number;
  present: number;
  absent: number;
  attendance_percentage: number;
}

interface TimetableSession {
  timetable_id: number;
  date: string;
  day: string;
  start_time: string;
  end_time: string;
  status: "Attended" | "Missed" | "Pending";
  note: string;
}

interface TimetableSummary {
  expected_sessions: number;
  attended_sessions: number;
  missed_sessions: number;
  pending_sessions: number;
  compliance_percentage: number;
}

interface TimetableCompliance {
  summary: TimetableSummary;
  sessions: TimetableSession[];
}

const API = "http://localhost:5173/api";

const LecturerReports: React.FC = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedUnitId, setSelectedUnitId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [students, setStudents] = useState<StudentReport[]>([]);
  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null);
  const [unitInfo, setUnitInfo] = useState<UnitInfo | null>(null);
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [timetableCompliance, setTimetableCompliance] =
    useState<TimetableCompliance | null>(null);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // GET LOGGED-IN LECTURER
  // ==========================================
  const getLecturerId = (): number | null => {
    try {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) return null;

      const user = JSON.parse(storedUser);
      return user.id ? Number(user.id) : null;
    } catch {
      return null;
    }
  };

  // ==========================================
  // CLEAR PREVIOUS REPORT
  // ==========================================
  const clearReport = () => {
    setStudents([]);
    setSummary(null);
    setClassInfo(null);
    setUnitInfo(null);
    setTimetableCompliance(null);
  };

  // ==========================================
  // LOAD LECTURER ASSIGNMENTS
  // ==========================================
  useEffect(() => {
    const loadAssignments = async () => {
      try {
        setLoading(true);
        setError("");

        const lecturerId = getLecturerId();

        if (!lecturerId) {
          setError("Lecturer is not logged in or lecturer ID is missing.");
          return;
        }

        const response = await axios.get(
          `${API}/lecturers/my-classes?lecturer_id=${lecturerId}`
        );

        if (
          response.data?.success &&
          Array.isArray(response.data.data)
        ) {
          setAssignments(response.data.data);
        } else {
          setAssignments([]);
          setError(
            response.data?.message || "No classes or units assigned."
          );
        }
      } catch (error: any) {
        console.error("LOAD REPORT ASSIGNMENTS ERROR:", error);
        setAssignments([]);
        setError(
          error.response?.data?.message ||
            "Failed to load your assignments."
        );
      } finally {
        setLoading(false);
      }
    };

    loadAssignments();
  }, []);

  // ==========================================
  // UNIQUE CLASSES
  // ==========================================
  const uniqueClasses = assignments.filter(
    (assignment, index, array) =>
      array.findIndex(
        (item) =>
          Number(item.class_id) === Number(assignment.class_id)
      ) === index
  );

  // ==========================================
  // UNITS FOR SELECTED CLASS
  // ==========================================
  const classUnits = assignments.filter(
    (assignment) =>
      Number(assignment.class_id) === Number(selectedClassId)
  );

  // ==========================================
  // CLASS CHANGE
  // ==========================================
  const handleClassChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setSelectedClassId(event.target.value);
    setSelectedUnitId("");
    clearReport();
    setError("");
  };

  // ==========================================
  // GENERATE REPORT
  // ==========================================
  const generateReport = async () => {
    if (!selectedClassId) {
      setError("Please select a class.");
      return;
    }

    if (!selectedUnitId) {
      setError("Please select a unit.");
      return;
    }

    if (!startDate || !endDate) {
      setError(
        "Please select both the From and To dates for timetable reporting."
      );
      return;
    }

    if (startDate > endDate) {
      setError("The From date cannot be after the To date.");
      return;
    }

    const lecturerId = getLecturerId();

    if (!lecturerId) {
      setError("Lecturer ID is missing. Please log in again.");
      return;
    }

    try {
      setGenerating(true);
      setError("");
      clearReport();

      const params = new URLSearchParams({
        class_id: selectedClassId,
        unit_id: selectedUnitId,
        lecturer_id: String(lecturerId),
        start_date: startDate,
        end_date: endDate,
      });

      const response = await axios.get(
        `${API}/attendance/report?${params.toString()}`
      );

      if (!response.data?.success) {
        setError(
          response.data?.message || "Failed to generate report."
        );
        return;
      }

      setClassInfo(response.data.class || null);
      setUnitInfo(response.data.unit || null);
      setSummary(response.data.summary || null);

      setStudents(
        Array.isArray(response.data.data)
          ? response.data.data
          : []
      );

      setTimetableCompliance(
        response.data.timetable_compliance || null
      );
    } catch (error: any) {
      console.error("GENERATE REPORT ERROR:", error);
      console.error("SERVER RESPONSE:", error.response?.data);

      clearReport();

      setError(
        error.response?.data?.message ||
          "Failed to generate attendance report."
      );
    } finally {
      setGenerating(false);
    }
  };

  // ==========================================
  // CSV VALUE FORMATTER
  // ==========================================
  const csvValue = (value: unknown) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  // ==========================================
  // DOWNLOAD COMPLETE REPORT AS CSV
  // ==========================================
  const downloadReportCSV = () => {
    if (!summary) {
      alert("Generate a report before downloading.");
      return;
    }

    const rows: string[][] = [];

    rows.push(["SAMS - ATTENDANCE REPORT"]);
    rows.push(["Class", classInfo?.class_code || ""]);
    rows.push([
      "Unit",
      `${unitInfo?.unit_code || ""} - ${unitInfo?.unit_name || ""}`,
    ]);
    rows.push(["Reporting period", `${startDate} to ${endDate}`]);
    rows.push([]);

    rows.push(["STUDENT ATTENDANCE"]);
    rows.push([
      "Admission No.",
      "Student Name",
      "Stream",
      "Present",
      "Absent",
      "Total Classes",
      "Attendance %",
    ]);

    students.forEach((student) => {
      rows.push([
        student.admission_number,
        student.full_name,
        student.stream || "",
        String(student.present),
        String(student.absent),
        String(student.total_classes),
        `${student.attendance_percentage}%`,
      ]);
    });

    rows.push([]);
    rows.push(["LECTURER TIMETABLE COMPLIANCE"]);

    if (timetableCompliance) {
      const timetableSummary = timetableCompliance.summary;

      rows.push(["Expected sessions", String(timetableSummary.expected_sessions)]);
      rows.push(["Attended sessions", String(timetableSummary.attended_sessions)]);
      rows.push(["Missed sessions", String(timetableSummary.missed_sessions)]);
      rows.push(["Pending sessions", String(timetableSummary.pending_sessions)]);
      rows.push([
        "Compliance",
        `${timetableSummary.compliance_percentage}%`,
      ]);
      rows.push([]);

      rows.push([
        "Date",
        "Day",
        "Scheduled Start",
        "Scheduled End",
        "Status",
        "Details",
      ]);

      timetableCompliance.sessions.forEach((session) => {
        rows.push([
          session.date,
          session.day,
          session.start_time,
          session.end_time,
          session.status,
          session.note,
        ]);
      });
    }

    const csv = rows
      .map((row) => row.map(csvValue).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
      `${classInfo?.class_code || "class"}_` +
      `${unitInfo?.unit_code || "unit"}_` +
      `attendance_report.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ==========================================
  // STATUS BADGE
  // ==========================================
  const statusStyle = (status: TimetableSession["status"]) => {
    switch (status) {
      case "Attended":
        return "bg-green-100 text-green-700";
      case "Missed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  // ==========================================
  // LOADING
  // ==========================================
  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Attendance Reports
        </h1>
        <p className="mt-4 text-gray-500">
          Loading your assigned classes...
        </p>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================
  return (
    <div className="p-8">
      {/* HEADER */}
      <div className="mb-8">
        <div className="flex items-center gap-4">
          <div className="bg-blue-100 p-4 rounded-xl">
            <FaFileAlt className="text-blue-600 text-3xl" />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Attendance Reports
            </h1>
            <p className="text-gray-500 mt-2">
              Review student attendance and your timetable compliance.
            </p>
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white rounded-xl shadow-md border p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-6">
          Report Filters
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Class
            </label>
            <select
              value={selectedClassId}
              onChange={handleClassChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Class</option>
              {uniqueClasses.map((assignment) => (
                <option
                  key={assignment.class_id}
                  value={assignment.class_id}
                >
                  {assignment.class_code}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Unit
            </label>
            <select
              value={selectedUnitId}
              onChange={(event) => {
                setSelectedUnitId(event.target.value);
                clearReport();
              }}
              disabled={!selectedClassId}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 disabled:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Unit</option>
              {classUnits.map((assignment) => (
                <option
                  key={`${assignment.class_id}-${assignment.unit_id}`}
                  value={assignment.unit_id}
                >
                  {assignment.unit_code} — {assignment.unit_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              From
            </label>
            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              To
            </label>
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-4">
          Both dates are required. Timetable sessions are calculated from
          active weekly timetable entries within this period.
        </p>

        <div className="flex justify-end mt-6">
          <button
            onClick={generateReport}
            disabled={generating}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold"
          >
            {generating ? "Generating..." : "Generate Report"}
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* REPORT */}
      {summary && (
        <div>
          {/* REPORT HEADER */}
          <div className="bg-white rounded-xl shadow-md border p-6 mb-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Attendance Report
                </h2>

                <p className="text-gray-600 mt-2">
                  Class:{" "}
                  <strong>{classInfo?.class_code || "-"}</strong>
                </p>

                <p className="text-gray-600">
                  Unit:{" "}
                  <strong>
                    {unitInfo?.unit_code || "-"} —{" "}
                    {unitInfo?.unit_name || "-"}
                  </strong>
                </p>

                <p className="text-gray-500 mt-2">
                  Period: {startDate} to {endDate}
                </p>
              </div>

              <button
                onClick={downloadReportCSV}
                className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
              >
                <FaDownload />
                Download CSV
              </button>
            </div>
          </div>

          {/* STUDENT SUMMARY CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Students</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">
                    {summary.total_students}
                  </p>
                </div>
                <FaUsers className="text-blue-600 text-3xl" />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Recorded Sessions
              </p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {summary.total_sessions}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Present</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">
                    {summary.present}
                  </p>
                </div>
                <FaCheckCircle className="text-green-600 text-3xl" />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Absent</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">
                    {summary.absent}
                  </p>
                </div>
                <FaTimesCircle className="text-red-600 text-3xl" />
              </div>
            </div>
          </div>

          {/* STUDENT ATTENDANCE PERCENTAGE */}
          <div className="bg-white rounded-xl shadow-md border p-6 mb-8">
            <p className="text-sm text-gray-500">
              Overall Student Attendance
            </p>
            <p className="text-4xl font-bold text-blue-600 mt-2">
              {summary.attendance_percentage}%
            </p>
          </div>

          {/* TIMETABLE COMPLIANCE */}
          {timetableCompliance && (
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="bg-indigo-100 p-3 rounded-xl">
                  <FaCalendarAlt className="text-indigo-600 text-2xl" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    Lecturer Timetable Compliance
                  </h2>
                  <p className="text-sm text-gray-500">
                    Scheduled sessions compared with recorded attendance registers.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <div className="bg-white rounded-xl shadow border p-5">
                  <p className="text-sm text-gray-500">Expected</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">
                    {timetableCompliance.summary.expected_sessions}
                  </p>
                </div>

                <div className="bg-white rounded-xl shadow border p-5">
                  <p className="text-sm text-gray-500">Attended</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">
                    {timetableCompliance.summary.attended_sessions}
                  </p>
                </div>

                <div className="bg-white rounded-xl shadow border p-5">
                  <p className="text-sm text-gray-500">Missed</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">
                    {timetableCompliance.summary.missed_sessions}
                  </p>
                </div>

                <div className="bg-white rounded-xl shadow border p-5">
                  <p className="text-sm text-gray-500">Pending</p>
                  <p className="text-3xl font-bold text-amber-600 mt-2">
                    {timetableCompliance.summary.pending_sessions}
                  </p>
                </div>

                <div className="bg-white rounded-xl shadow border p-5">
                  <p className="text-sm text-gray-500">Compliance</p>
                  <p className="text-3xl font-bold text-indigo-600 mt-2">
                    {timetableCompliance.summary.compliance_percentage}%
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md border overflow-hidden">
                <div className="p-5 border-b">
                  <h3 className="text-xl font-bold text-gray-800">
                    Scheduled Session History
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Each timetable occurrence is checked against the attendance
                    session records.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="p-4 text-left">Date</th>
                        <th className="p-4 text-left">Day</th>
                        <th className="p-4 text-left">Scheduled Time</th>
                        <th className="p-4 text-left">Status</th>
                        <th className="p-4 text-left">Details</th>
                      </tr>
                    </thead>

                    <tbody>
                      {timetableCompliance.sessions.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="p-10 text-center text-gray-500"
                          >
                            No active timetable sessions were scheduled
                            during this reporting period for this class and unit.
                          </td>
                        </tr>
                      ) : (
                        timetableCompliance.sessions.map((session, index) => (
                          <tr
                            key={`${session.timetable_id}-${session.date}-${index}`}
                            className="border-t hover:bg-gray-50"
                          >
                            <td className="p-4 font-medium">
                              {session.date}
                            </td>
                            <td className="p-4">{session.day}</td>
                            <td className="p-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-2">
                                <FaClock className="text-gray-400" />
                                {session.start_time.slice(0, 5)} –{" "}
                                {session.end_time.slice(0, 5)}
                              </span>
                            </td>
                            <td className="p-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-bold ${statusStyle(
                                  session.status
                                )}`}
                              >
                                {session.status === "Missed"
                                  ? "Missed"
                                  : session.status}
                              </span>
                            </td>
                            <td className="p-4 text-sm text-gray-600">
                              {session.note}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 border-t bg-gray-50 text-xs text-gray-500">
                  "Missed" means no attendance register was recorded for
                  the scheduled session. It does not independently prove
                  physical absence.
                </div>
              </div>
            </div>
          )}

          {/* STUDENT REPORT TABLE */}
          <div className="bg-white rounded-xl shadow-md border overflow-hidden">
            <div className="p-5 border-b">
              <h2 className="text-xl font-bold text-gray-800">
                Student Attendance
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-4 text-left">#</th>
                    <th className="p-4 text-left">Admission No.</th>
                    <th className="p-4 text-left">Student Name</th>
                    <th className="p-4 text-left">Stream</th>
                    <th className="p-4 text-center">Present</th>
                    <th className="p-4 text-center">Absent</th>
                    <th className="p-4 text-center">Total</th>
                    <th className="p-4 text-center">Attendance %</th>
                  </tr>
                </thead>

                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="p-10 text-center text-gray-500"
                      >
                        No student attendance records found for the selected
                        filters.
                      </td>
                    </tr>
                  ) : (
                    students.map((student, index) => (
                      <tr
                        key={student.student_id}
                        className="border-t hover:bg-gray-50"
                      >
                        <td className="p-4">{index + 1}</td>
                        <td className="p-4 font-medium">
                          {student.admission_number}
                        </td>
                        <td className="p-4 font-semibold">
                          {student.full_name}
                        </td>
                        <td className="p-4">
                          {student.stream || "-"}
                        </td>
                        <td className="p-4 text-center">
                          <span className="text-green-600 font-bold">
                            {student.present}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <span className="text-red-600 font-bold">
                            {student.absent}
                          </span>
                        </td>
                        <td className="p-4 text-center font-semibold">
                          {student.total_classes}
                        </td>
                        <td className="p-4 text-center">
                          <span
                            className={`font-bold ${
                              student.attendance_percentage >= 75
                                ? "text-green-600"
                                : student.attendance_percentage >= 50
                                  ? "text-yellow-600"
                                  : "text-red-600"
                            }`}
                          >
                            {student.attendance_percentage}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LecturerReports;
