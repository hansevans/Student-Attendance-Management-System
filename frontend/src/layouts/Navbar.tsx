
import {
  FaBell,
  FaUserCircle,
  FaBars,
  FaTimes,
} from "react-icons/fa";

interface NavbarProps {
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function Navbar({
  sidebarOpen,
  setSidebarOpen,
}: NavbarProps) {
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#D7E2F0] bg-[#EFF4FC] px-4 py-4 shadow-sm sm:px-6 lg:px-8">

      {/* Left Side */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">

        {/* Sidebar Toggle */}
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="shrink-0 rounded-lg p-2.5 text-[#172554] transition hover:bg-[#DCE8F8] hover:text-[#2563EB]"
          aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
        >
          {sidebarOpen ? (
            <FaTimes size={20} />
          ) : (
            <FaBars size={20} />
          )}
        </button>

        {/* Title */}
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold text-[#172554] sm:text-xl lg:text-2xl">
            Student Attendance Management System
          </h1>

          <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
            {today}
          </p>
        </div>
      </div>

      {/* Right Side */}
      <div className="ml-3 flex shrink-0 items-center gap-3 sm:gap-5">

        {/* Notifications */}
        <button
          type="button"
          className="relative rounded-full p-2.5 text-[#2563EB] transition hover:bg-[#DCE8F8]"
          aria-label="Notifications"
        >
          <FaBell size={20} />

          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            3
          </span>
        </button>

        {/* User */}
        <div className="flex items-center gap-2 sm:gap-3">
          <FaUserCircle
            size={38}
            className="shrink-0 text-[#2563EB] sm:text-[42px]"
          />

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#172554]">
              Lecturer
            </p>

            <p className="text-xs text-[#64748B]">
              Welcome back
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
