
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
  const [isOpen, setIsOpen] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed left-4 top-4 z-50 rounded-lg bg-[#172554] p-3 text-white shadow-lg transition hover:bg-[#1e3a8a]"
          aria-label="Show sidebar"
        >
          <FaBars size={22} />
        </button>
      )}

      {isOpen && (
        <aside className="flex h-screen w-64 shrink-0 flex-col bg-[#172554] text-[#F8FAFC] shadow-lg">

          {/* Brand */}
          <div className="border-b border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-xl font-bold text-white shadow-md">
                S
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-wide text-white">
                  SAMS
                </h1>
                <p className="text-xs font-semibold tracking-wider text-blue-300">
                  ATTENDANCE MANAGEMENT
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-300">
              Student Attendance Management System
            </p>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 py-2 text-sm text-slate-200 transition hover:bg-[#334155] hover:text-white"
              aria-label="Hide sidebar"
            >
              <FaTimes size={14} />
              Hide menu
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto p-4">
            <p className="px-4 pb-3 pt-2 text-xs font-semibold uppercase tracking-widest text-blue-300/70">
              Main Menu
            </p>

            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-all duration-200 ${
                      isActive
                        ? "bg-[#2563EB] font-semibold text-white shadow-md"
                        : "text-slate-200 hover:bg-[#334155] hover:text-white"
                    }`
                  }
                >
                  <Icon size={18} className="shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="border-t border-white/10 p-4">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-200 transition hover:bg-red-500/15 hover:text-red-300"
            >
              <FaSignOutAlt size={18} />
              <span>Logout</span>
            </button>

            <p className="mt-3 text-center text-xs text-slate-400">
              SAMS © 2026
            </p>
          </div>
        </aside>
      )}
    </>
  );
}
