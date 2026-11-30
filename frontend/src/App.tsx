import { Routes, Route, Navigate } from "react-router-dom";

// ==============================
// ADMIN PAGES
// ==============================
import Login from "./pages/Login";
import SuperAdminDashboard from "./pages/superadmin/Dashboard";
import DepartmentAdmins from "./pages/superadmin/DepartmentAdmins";
import Departments from "./pages/superadmin/Departments";
import Dashboard from "./pages/admin/Dashboard";
import Lecturers from "./pages/admin/Lecturers";
import Students from "./pages/admin/Students";
import Classes from "./pages/admin/Classes";
import TodayClasses from "./pages/admin/TodayClasses";
import Attendance from "./pages/admin/Attendance";
import AttendanceHistory from "./pages/admin/AttendanceHistory";
import Reports from "./pages/admin/Reports";
import Profile from "./pages/admin/Profile";
import ClassDetails from "./pages/admin/ClassDetails";
import Courses from "./pages/admin/Courses";
import Units from "./pages/admin/Units";
import ClassStudents from "./pages/admin/ClassStudents";
import ClassUnits from "./pages/admin/ClassUnits";
import ClassUnitAssign from "./pages/admin/ClassUnitAssign";
import ClassTimetable from "./pages/admin/ClassTimetable";
import Timetable from "./pages/admin/Timetable";
import SuperAdminLayout from "./layouts/SuperAdminLayout";
import SuperAdminReports from "./pages/superadmin/Reports";
// ==============================
// GENERAL PAGES
// ==============================
import SetPassword from "./pages/SetPassword";

// ==============================
// LECTURER PAGES
// ==============================
import LecturerDashboard from "./pages/lecturer/LecturerDashboard";
import MyClasses from "./pages/lecturer/MyClasses";
import TakeAttendance from "./pages/lecturer/TakeAttendance";
import LecturerAttendanceHistory from "./pages/lecturer/LecturerAttendanceHistory";
import LecturerReports from "./pages/lecturer/LecturerReports";
import LecturerStudentAttendanceDetails from "./pages/lecturer/LecturerStudentAttendanceDetails";
import LecturerClassDetails from "./pages/lecturer/LecturerClassDetails";

// ==============================
// LAYOUTS
// ==============================
import MainLayout from "./layouts/MainLayout";
import LecturerLayout from "./layouts/LecturerLayout";

function RequireSuperAdmin({
  children,
}: {
  children: React.ReactNode;
}) {
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  if (!user || user.role !== "super_admin") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}


export default function App() {
  return (
    <Routes>

      {/* =====================================================
          LOGIN
      ===================================================== */}
      <Route
        path="/"
        element={<Login />}
      />
      {/* SUPER ADMIN ROUTES */}
{/* SUPER ADMIN ROUTES */}
<Route
  element={
    <RequireSuperAdmin>
      <SuperAdminLayout />
    </RequireSuperAdmin>
  }
>
  <Route
    path="/superadmin/dashboard"
    element={<SuperAdminDashboard />}
  />

  <Route
    path="/superadmin/departments"
    element={<Departments />}
  />

  <Route
    path="/superadmin/department-admins"
    element={<DepartmentAdmins />}
  />

  <Route
    path="/superadmin/reports"
    element={<SuperAdminReports />}
  />
</Route>
      {/* =====================================================
          ADMIN ROUTES
      ===================================================== */}
      <Route element={<MainLayout />}>

        {/* DASHBOARD */}
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        {/* LECTURERS */}
        <Route
          path="/lecturers"
          element={<Lecturers />}
        />

        {/* STUDENTS */}
        <Route
          path="/students"
          element={<Students />}
        />

        {/* CLASSES */}
        <Route
          path="/classes"
          element={<Classes />}
        />

        {/* CLASS DETAILS */}
        <Route
          path="/classes/:id"
          element={<ClassDetails />}
        />

        {/* CLASS STUDENTS */}
        <Route
          path="/classes/:id/students"
          element={<ClassStudents />}
        />

        {/* CLASS UNITS */}
        <Route
          path="/classes/:id/units"
          element={<ClassUnits />}
        />

        {/* ASSIGN UNIT */}
        <Route
          path="/classes/:id/units/assign"
          element={<ClassUnitAssign />}
        />

        {/* COURSES */}
        <Route
  path="/courses"
  element={<Courses />}
/>

{/* UNITS */}
<Route
  path="/units"
  element={<Units />}
/>

{/* ADMIN TIMETABLE MANAGEMENT */}
<Route
  path="/timetable"
  element={<Timetable />}
/>

{/* CLASS TIMETABLE */}
<Route
  path="/classes/:id/timetable"
  element={<ClassTimetable />}
/>

{/* TODAY'S CLASSES */}
<Route
  path="/today-classes"
  element={<TodayClasses />}
/>

{/* ADMIN ATTENDANCE */}
<Route
  path="/attendance/:classId"
  element={<Attendance />}
/>
        

        {/* ADMIN ATTENDANCE HISTORY */}
        <Route
          path="/attendance-history"
          element={<AttendanceHistory />}
        />

        {/* ADMIN REPORTS */}
        <Route
          path="/reports"
          element={<Reports />}
        />

        {/* ADMIN PROFILE */}
        <Route
          path="/profile"
          element={<Profile />}
        />

      </Route>


      {/* =====================================================
          LECTURER ROUTES
      ===================================================== */}
      <Route element={<LecturerLayout />}>

        {/* LECTURER DASHBOARD */}
        <Route
          path="/lecturer/dashboard"
          element={<LecturerDashboard />}
        />

        {/* MY CLASSES */}
        <Route
          path="/lecturer/classes"
          element={<MyClasses />}
        />

        {/* LECTURER CLASS DETAILS */}
        <Route
          path="/lecturer/classes/:id"
          element={<LecturerClassDetails />}
        />

        {/* TAKE ATTENDANCE */}
        <Route
          path="/lecturer/attendance"
          element={<TakeAttendance />}
        />

        {/* ATTENDANCE HISTORY */}
        <Route
          path="/lecturer/attendance-history"
          element={<LecturerAttendanceHistory />}
        />

        {/* STUDENT ATTENDANCE DETAILS */}
        <Route
          path="/lecturer/attendance-history/student"
          element={<LecturerStudentAttendanceDetails />}
        />

        {/* REPORTS */}
        <Route
          path="/lecturer/reports"
          element={<LecturerReports />}
        />

      </Route>


      {/* =====================================================
          PASSWORD SETUP
      ===================================================== */}
      <Route
        path="/set-password"
        element={<SetPassword />}
      />


      {/* =====================================================
          404
      ===================================================== */}
      <Route
        path="*"
        element={
          <div className="flex items-center justify-center h-screen">
            <h1 className="text-4xl font-bold text-red-600">
              404 - Page Not Found
            </h1>
          </div>
        }
      />

    </Routes>
  );
}
