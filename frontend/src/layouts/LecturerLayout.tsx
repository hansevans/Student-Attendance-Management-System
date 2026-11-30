import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaChalkboardTeacher,
  FaClipboardCheck,
  FaHistory,
  FaChartBar,
  FaSignOutAlt,
  FaBars,
  FaTimes,
} from "react-icons/fa";
import TopBar from "../components/TopBar";

const menuItems = [
  {
    name: "Dashboard",
    path: "/lecturer/dashboard",
    icon: FaHome,
  },
  {
    name: "My Classes",
    path: "/lecturer/classes",
    icon: FaChalkboardTeacher,
  },
  {
    name: "Take Attendance",
    path: "/lecturer/attendance",
    icon: FaClipboardCheck,
  },
  {
    name: "Attendance History",
    path: "/lecturer/attendance-history",
    icon: FaHistory,
  },
  {
    name: "Reports",
    path: "/lecturer/reports",
    icon: FaChartBar,
  },
];

export default function LecturerLayout() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      {sidebarOpen && (
        <aside className="w-64 bg-green-700 text-white flex flex-col shadow-lg">
          <div className="p-6 border-b border-green-600">
            <h1 className="text-3xl font-bold">SAMS</h1>
            <p className="text-green-200 text-sm">
              Lecturer Portal
            </p>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                      isActive
                        ? "bg-white text-green-700 font-semibold"
                        : "hover:bg-green-600"
                    }`
                  }
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="border-t border-green-600 p-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-green-600 transition"
            >
              <FaSignOutAlt />
              <span>Logout</span>
            </button>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center bg-white shadow-md">
          {/* Sidebar Toggle Button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-4 p-2 text-gray-600 hover:text-green-700 hover:bg-gray-100 rounded-lg transition"
            aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
          >
            {sidebarOpen ? (
              <FaTimes size={22} />
            ) : (
              <FaBars size={22} />
            )}
          </button>

          <div className="flex-1">
            <TopBar />
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}