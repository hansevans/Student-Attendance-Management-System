
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaCalendarAlt,
  FaClipboardCheck,
  FaChartBar,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaSchool,
  FaBook,
} from "react-icons/fa";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: FaHome },
  { name: "Classes", path: "/classes", icon: FaSchool },
  { name: "Courses", path: "/courses", icon: FaBook },
  { name: "Units", path: "/units", icon: FaBook },
  { name: "Lecturers", path: "/lecturers", icon: FaChalkboardTeacher },
  { name: "Students", path: "/students", icon: FaUserGraduate },
  { name: "Today's Classes", path: "/today-classes", icon: FaCalendarAlt },
  {
    name: "Attendance History",
    path: "/attendance-history",
    icon: FaClipboardCheck,
  },
  { name: "Reports", path: "/reports", icon: FaChartBar },
  { name: "Profile", path: "/profile", icon: FaUser },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed left-4 top-4 z-[60] rounded-lg bg-slate-900 p-3 text-white shadow-lg hover:bg-slate-800 transition md:hidden"
        aria-label="Open menu"
      >
        <FaBars size={22} />
      </button>

      {/* Mobile overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-64 flex-col
          bg-slate-900 text-slate-200 shadow-xl
          transition-transform duration-300
          md:static md:z-auto md:translate-x-0
          ${
            isOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* Logo */}
        <div className="relative border-b border-slate-700 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 text-white font-bold text-xl">
              S
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-wide text-white">
                SAMS
              </h1>
              <p className="text-xs text-teal-400 font-medium">
                MANAGEMENT SYSTEM
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            Student Attendance Management System
          </p>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="absolute right-4 top-4 text-slate-400 hover:text-white md:hidden"
            aria-label="Close menu"
          >
            <FaTimes size={22} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          <p className="px-4 pb-3 pt-2 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Main Menu
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg px-4 py-3 transition-all duration-200 ${
                    isActive
                      ? "bg-teal-600 text-white shadow-md shadow-teal-950/30 font-semibold"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon
                  size={18}
                  className="shrink-0"
                />
                <span className="text-sm">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-slate-700 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-slate-300 transition hover:bg-red-600/15 hover:text-red-400"
          >
            <FaSignOutAlt size={18} />
            <span className="text-sm font-medium">Logout</span>
          </button>

          <p className="mt-3 text-center text-xs text-slate-500">
            SAMS © 2026
          </p>
        </div>
      </aside>
    </>
  );
}
