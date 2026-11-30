
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  Building2,
  Users,
  GraduationCap,
  UserRound,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

interface DashboardSummary {
  total_departments: number;
  total_department_admins: number;
  total_lecturers: number;
  total_students: number;
}

interface Department {
  id: number;
  name: string;
  code: string;
  administrator_count: number;
  created_at: string;
}

interface DashboardData {
  summary: DashboardSummary;
  departments: Department[];
}

const API_URL = "http://localhost:5000/api";

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>({
    summary: {
      total_departments: 0,
      total_department_admins: 0,
      total_lecturers: 0,
      total_students: 0,
    },
    departments: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Your session has expired. Please log in again.");
        return;
      }

      const response = await axios.get(
        `${API_URL}/dashboard/superadmin-summary`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.data.success) {
        throw new Error("Unable to retrieve dashboard data.");
      }

      setData({
        summary: response.data.summary,
        departments: response.data.departments,
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();

    const handleDataUpdate = () => {
      loadDashboard();
    };

    window.addEventListener("sams-data-updated", handleDataUpdate);

    return () => {
      window.removeEventListener("sams-data-updated", handleDataUpdate);
    };
  }, [loadDashboard]);

  const statistics = [
    {
      title: "Total Departments",
      value: data.summary.total_departments,
      icon: Building2,
      color: "blue",
      description: "Registered departments",
    },
    {
      title: "Department Admins",
      value: data.summary.total_department_admins,
      icon: ShieldCheck,
      color: "violet",
      description: "Administrator accounts",
    },
    {
      title: "Total Lecturers",
      value: data.summary.total_lecturers,
      icon: Users,
      color: "emerald",
      description: "Active lecturer accounts",
    },
    {
      title: "Total Students",
      value: data.summary.total_students,
      icon: GraduationCap,
      color: "amber",
      description: "Registered students",
    },
  ];

  const colorStyles: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <div className="min-h-screen space-y-7 bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
            System Administration
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Super Admin Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Overview of institutional departments and users.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Dashboard
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <p className="mt-3 text-3xl font-bold text-slate-900">
                    {loading ? "—" : stat.value.toLocaleString()}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${colorStyles[stat.color]}`}>
                  <Icon size={22} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Department Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Registered departments and their assigned administrators.
            </p>
          </div>

          <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {data.departments.length} departments
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading department information...
          </div>
        ) : data.departments.length === 0 ? (
          <div className="p-10 text-center">
            <Building2
              size={35}
              className="mx-auto mb-3 text-slate-300"
            />
            <p className="font-semibold text-slate-700">
              No departments registered
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Add a department to see it displayed here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">#</th>
                  <th className="px-5 py-4 font-semibold">Department</th>
                  <th className="px-5 py-4 font-semibold">Code</th>
                  <th className="px-5 py-4 font-semibold">
                    Administrators
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {data.departments.map((department, index) => (
                  <tr
                    key={department.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-800">
                      {department.name}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                        {department.code}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 text-slate-600">
                        <UserRound size={15} />
                        {department.administrator_count}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
