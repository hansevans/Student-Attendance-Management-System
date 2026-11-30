
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "./Navbar";

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-100">

      {/* Fixed Sidebar */}
      {sidebarOpen && (
        <div className="h-screen shrink-0">
          <Sidebar />
        </div>
      )}

      {/* Main Application Area */}
      <div className="flex min-w-0 min-h-0 flex-1 flex-col overflow-hidden">

        {/* Top Navigation */}
        <Navbar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Independently Scrollable Dashboard */}
        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
