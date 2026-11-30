
import { useEffect, useState } from "react";
import api from "../../services/api";
import Card from "../../components/ui/Card";
import {
  FaUsers,
  FaChalkboardTeacher,
  FaClipboardCheck,
  FaCheckCircle,
  FaTimesCircle,
  FaCalendarDay,
  FaClock,
  FaMapMarkerAlt,
  FaChartBar,
} from "react-icons/fa";

interface DashboardSummary {
  total_classes: number;
  total_students: number;
  total_lecturers: number;
  total_units: number;
  today_sessions: number;
  today_present: number;
  today_absent: number;
  today_attendance_percentage: number;
}

interface DailyReport {
  report_date: string;
  scheduled_classes: number;
  conducted_classes: number;
  missed_classes: number;
  pending_classes: number;
  students_present: number;
  students_absent: number;
  attendance_percentage: number;
}

interface SemesterReport {
  academic_year: string | null;
  semester: string | null;
  weekly_timetable_slots: number;
  sessions_conducted: number;
  students_present: number;
  students_absent: number;
  attendance_percentage: number;
  missed_classes: number | null;
  missed_classes_tracked: boolean;
}

interface ClassActivity {
  timetable_id: number;
  class_id: number;
  unit_id: number;
  lecturer_id: number | null;
  class_code: string;
  unit_code: string;
  unit_name: string;
  lecturer_name: string | null;
  start_time: string;
  end_time: string;
  room: string | null;
  session_id: number | null;
  registered_at: string | null;
  students_marked: number;
  present_count: number;
  absent_count: number;
  attendance_status:
    | "On Time"
    | "Late"
    | "Missed"
    | "Upcoming"
    | "In Progress";
  minutes_late: number;
}

interface DashboardResponse {
  success: boolean;
  message?: string;
  summary: DashboardSummary;
  daily_report: DailyReport;
  semester_report: SemesterReport;
  class_activity: ClassActivity[];
}

const formatTime = (time: string | null) => {
  if (!time) return "--:--";
  return String(time).slice(0, 5);
};

const formatRegistrationTime = (value: string | null) => {
  if (!value) return "Not registered";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case "On Time":
      return "bg-green-100 text-green-700";
    case "Late":
      return "bg-orange-100 text-orange-700";
    case "Missed":
      return "bg-red-100 text-red-700";
    case "In Progress":
      return "bg-blue-100 text-blue-700";
    case "Upcoming":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

interface BarItemProps {
  label: string;
  value: number;
  maximum: number;
  color: string;
}

const BarItem = ({
  label,
  value,
  maximum,
  color,
}: BarItemProps) => {
  const width = maximum > 0
    ? Math.max((value / maximum) * 100, value > 0 ? 2 : 0)
    : 0;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center gap-3">
        <span className="text-sm text-gray-600">{label}</span>
        <span className="font-semibold text-gray-800">{value}</span>
      </div>

      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
};

interface DonutChartProps {
  present: number;
  absent: number;
  title: string;
}

const DonutChart = ({
  present,
  absent,
  title,
}: DonutChartProps) => {
  const total = present + absent;
  const presentPercentage = total > 0
    ? (present / total) * 100
    : 0;

  const absentPercentage = total > 0
    ? (absent / total) * 100
    : 0;

  return (
    <div className="bg-white rounded-xl border shadow-sm p-6">
      <h3 className="font-semibold text-gray-800 mb-5">
        {title}
      </h3>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div
          className="w-40 h-40 rounded-full flex items-center justify-center shrink-0"
          style={{
            background:
              total > 0
                ? `conic-gradient(#16a34a 0% ${presentPercentage}%, #dc2626 ${presentPercentage}% 100%)`
                : "#e5e7eb",
          }}
        >
          <div className="w-24 h-24 bg-white rounded-full flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-gray-800">
              {total > 0
                ? `${Math.round(presentPercentage)}%`
                : "0%"}
            </span>
            <span className="text-xs text-gray-500">
              Present
            </span>
          </div>
        </div>

        <div className="space-y-4 w-full">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-600" />
              <span className="text-sm text-gray-600">
                Present
              </span>
            </div>
            <span className="font-semibold text-gray-800">
              {present}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-600" />
              <span className="text-sm text-gray-600">
                Absent
              </span>
            </div>
            <span className="font-semibold text-gray-800">
              {absent}
            </span>
          </div>

          <div className="pt-3 border-t flex justify-between">
            <span className="text-sm text-gray-500">
              Total records
            </span>
            <span className="font-bold text-gray-800">
              {total}
            </span>
          </div>

          {total === 0 && (
            <p className="text-xs text-gray-400">
              No attendance records available.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [summary, setSummary] =
    useState<DashboardSummary | null>(null);

  const [dailyReport, setDailyReport] =
    useState<DailyReport | null>(null);

  const [semesterReport, setSemesterReport] =
    useState<SemesterReport | null>(null);

  const [classActivity, setClassActivity] =
    useState<ClassActivity[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");
const response = await api.get<DashboardResponse>(
  "/dashboard/admin-summary"
);
        if (!response.data?.success) {
          setError(
            response.data?.message ||
              "Failed to load dashboard."
          );
          return;
        }

        setSummary(response.data.summary || null);
        setDailyReport(response.data.daily_report || null);
        setSemesterReport(response.data.semester_report || null);

        setClassActivity(
          Array.isArray(response.data.class_activity)
            ? response.data.class_activity
            : []
        );
      } catch (error: any) {
        console.error("ADMIN DASHBOARD ERROR:", error);
        console.error("SERVER RESPONSE:", error.response?.data);

        setError(
          error.response?.data?.message ||
            "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const onTimeCount = classActivity.filter(
    item => item.attendance_status === "On Time"
  ).length;

  const lateCount = classActivity.filter(
    item => item.attendance_status === "Late"
  ).length;

  const missedCount = classActivity.filter(
    item => item.attendance_status === "Missed"
  ).length;

  const pendingCount = classActivity.filter(
    item =>
      item.attendance_status === "Upcoming" ||
      item.attendance_status === "In Progress"
  ).length;

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">
          Admin Dashboard
        </h1>
        <p className="text-gray-500">
          Loading dashboard reports...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Admin Dashboard
        </h1>
        <p className="text-gray-500 mt-1">{today}</p>
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* GENERAL STATISTICS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card
          title="Total Classes"
          value={summary?.total_classes ?? 0}
        />
        <Card
          title="Total Students"
          value={summary?.total_students ?? 0}
        />
        <Card
          title="Total Lecturers"
          value={summary?.total_lecturers ?? 0}
        />
        <Card
          title="Total Units"
          value={summary?.total_units ?? 0}
        />
      </div>

      {/* DAILY REPORT CHARTS */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <FaChartBar className="text-blue-600 text-2xl" />
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">
              Daily Attendance Report
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Today's class delivery and student attendance.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* DAILY CLASS BAR CHART */}
          <div className="bg-white rounded-xl border shadow-sm p-6">
            <h3 className="font-semibold text-gray-800 mb-6">
              Class Status Overview
            </h3>

            <div className="space-y-6">
              <BarItem
                label="Scheduled classes"
                value={dailyReport?.scheduled_classes ?? 0}
                maximum={dailyReport?.scheduled_classes ?? 0}
                color="bg-blue-600"
              />

              <BarItem
                label="Conducted classes"
                value={dailyReport?.conducted_classes ?? 0}
                maximum={dailyReport?.scheduled_classes ?? 0}
                color="bg-green-600"
              />

              <BarItem
                label="Missed classes"
                value={dailyReport?.missed_classes ?? 0}
                maximum={dailyReport?.scheduled_classes ?? 0}
                color="bg-red-600"
              />

              <BarItem
                label="Upcoming / In progress"
                value={dailyReport?.pending_classes ?? 0}
                maximum={dailyReport?.scheduled_classes ?? 0}
                color="bg-yellow-500"
              />
            </div>

            <p className="text-xs text-gray-400 mt-6">
              Missed classes are counted after their scheduled end time
              when no attendance session has been registered.
            </p>
          </div>

          {/* DAILY STUDENT DONUT */}
          <DonutChart
            title="Today's Student Attendance"
            present={dailyReport?.students_present ?? 0}
            absent={dailyReport?.students_absent ?? 0}
          />
        </div>

        {/* DAILY SUMMARY CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Attendance Sessions
            </p>
            <p className="text-2xl font-bold text-blue-600 mt-2">
              {summary?.today_sessions ?? 0}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <p className="text-sm text-gray-500">Students Present</p>
            <p className="text-2xl font-bold text-green-600 mt-2">
              {dailyReport?.students_present ?? 0}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <p className="text-sm text-gray-500">Students Absent</p>
            <p className="text-2xl font-bold text-red-600 mt-2">
              {dailyReport?.students_absent ?? 0}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Attendance Rate
            </p>
            <p className="text-2xl font-bold text-blue-600 mt-2">
              {dailyReport?.attendance_percentage ?? 0}%
            </p>
          </div>
        </div>
      </section>

      {/* SEMESTER REPORT */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <FaClipboardCheck className="text-indigo-600 text-2xl" />
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">
              Semester Attendance Report
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {semesterReport?.semester
                ? `${semesterReport.semester} • Academic Year ${semesterReport.academic_year}`
                : "No active semester timetable found."}
            </p>
          </div>
        </div>

        {semesterReport?.semester ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border rounded-xl p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                  Sessions Conducted
                </p>
                <p className="text-2xl font-bold text-blue-600 mt-2">
                  {semesterReport.sessions_conducted}
                </p>
              </div>

              <div className="bg-white border rounded-xl p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                  Weekly Timetable Slots
                </p>
                <p className="text-2xl font-bold text-gray-800 mt-2">
                  {semesterReport.weekly_timetable_slots}
                </p>
              </div>

              <div className="bg-white border rounded-xl p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                  Students Present
                </p>
                <p className="text-2xl font-bold text-green-600 mt-2">
                  {semesterReport.students_present}
                </p>
              </div>

              <div className="bg-white border rounded-xl p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                  Students Absent
                </p>
                <p className="text-2xl font-bold text-red-600 mt-2">
                  {semesterReport.students_absent}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* SEMESTER CLASS REPORT */}
              <div className="bg-white rounded-xl border shadow-sm p-6">
                <h3 className="font-semibold text-gray-800 mb-6">
                  Semester Class Summary
                </h3>

                <BarItem
                  label="Sessions conducted"
                  value={semesterReport.sessions_conducted}
                  maximum={Math.max(
                    semesterReport.sessions_conducted,
                    semesterReport.weekly_timetable_slots
                  )}
                  color="bg-blue-600"
                />

                <div className="mt-6 p-4 rounded-lg bg-yellow-50 border border-yellow-200">
                  <p className="text-sm font-semibold text-yellow-800">
                    Historical missed classes: Not tracked
                  </p>
                  <p className="text-xs text-yellow-700 mt-1">
                    The database does not yet store semester date
                    boundaries or historical missed-lesson records.
                    Weekly timetable slots are not a semester total.
                  </p>
                </div>
              </div>

              {/* SEMESTER STUDENT DONUT */}
              <DonutChart
                title="Semester Student Attendance"
                present={semesterReport.students_present}
                absent={semesterReport.students_absent}
              />
            </div>

            <div className="bg-white border rounded-xl shadow-sm p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-800">
                    Semester Attendance Rate
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Based on recorded present and absent student records.
                  </p>
                </div>

                <p className="text-3xl font-bold text-indigo-600">
                  {semesterReport.attendance_percentage}%
                </p>
              </div>

              <div className="h-4 bg-gray-100 rounded-full overflow-hidden mt-5">
                <div
                  className="h-full bg-indigo-600 rounded-full"
                  style={{
                    width: `${semesterReport.attendance_percentage}%`,
                  }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white border rounded-xl p-8 text-center text-gray-500">
            No active semester timetable is available for reporting.
          </div>
        )}
      </section>

      {/* TODAY'S CLASS ATTENDANCE MONITOR */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <FaCalendarDay className="text-blue-600 text-2xl" />
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">
              Today's Class Attendance Monitor
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Monitor scheduled lessons and lecturer attendance registration.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border rounded-xl p-4 shadow-sm">
            <p className="text-sm text-gray-500">On Time</p>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {onTimeCount}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-4 shadow-sm">
            <p className="text-sm text-gray-500">Late</p>
            <p className="text-2xl font-bold text-orange-600 mt-1">
              {lateCount}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-4 shadow-sm">
            <p className="text-sm text-gray-500">Missed</p>
            <p className="text-2xl font-bold text-red-600 mt-1">
              {missedCount}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-4 shadow-sm">
            <p className="text-sm text-gray-500">
              Upcoming / In Progress
            </p>
            <p className="text-2xl font-bold text-blue-600 mt-1">
              {pendingCount}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4 text-left">Class</th>
                  <th className="p-4 text-left">Unit</th>
                  <th className="p-4 text-left">Lecturer</th>
                  <th className="p-4 text-left">Scheduled Time</th>
                  <th className="p-4 text-left">Room</th>
                  <th className="p-4 text-left">Registered At</th>
                  <th className="p-4 text-center">Students</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>

              <tbody>
                {classActivity.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="p-10 text-center text-gray-500"
                    >
                      No active timetable entries found for today.
                    </td>
                  </tr>
                ) : (
                  classActivity.map(item => (
                    <tr
                      key={item.timetable_id}
                      className="border-t hover:bg-gray-50"
                    >
                      <td className="p-4 font-semibold text-gray-800">
                        {item.class_code}
                      </td>

                      <td className="p-4">
                        <p className="font-medium">{item.unit_code}</p>
                        <p className="text-sm text-gray-500">
                          {item.unit_name}
                        </p>
                      </td>

                      <td className="p-4">
                        {item.lecturer_name || "Not assigned"}
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <FaClock className="text-blue-500" />
                          {formatTime(item.start_time)} -{" "}
                          {formatTime(item.end_time)}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <FaMapMarkerAlt className="text-red-500" />
                          {item.room || "Not specified"}
                        </div>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        {item.registered_at
                          ? formatRegistrationTime(item.registered_at)
                          : "—"}

                        {item.attendance_status === "Late" && (
                          <p className="text-xs text-orange-600 font-semibold mt-1">
                            {item.minutes_late} minutes late
                          </p>
                        )}
                      </td>

                      <td className="p-4 text-center">
                        {item.session_id ? (
                          <div>
                            <p className="font-semibold">
                              {item.students_marked}
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.present_count} present /{" "}
                              {item.absent_count} absent
                            </p>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td className="p-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ${getStatusStyle(
                            item.attendance_status
                          )}`}
                        >
                          {item.attendance_status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
