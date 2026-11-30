
import { useEffect, useState } from "react";
import axios from "axios";
import {
  FileBarChart,
  Building2,
  ShieldCheck,
  Users,
  GraduationCap,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

interface ReportData {
  total_departments: number;
  total_department_admins: number;
  total_lecturers: number;
  total_students: number;
}

const API_URL = "http://localhost:5000/api";

export default function Reports() {
  const [data, setData] = useState<ReportData>({
    total_departments: 0,
    total_department_admins: 0,
    total_lecturers: 0,
    total_students: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReport = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API_URL}/dashboard/superadmin-summary`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.data.success) {
        throw new Error("Unable to load system report.");
      }

      setData(response.data.summary);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to load report."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const reportItems = [
    {
      label: "Total Departments",
      value: data.total_departments,
      icon: Building2,
    },
    {
      label: "Department Administrators",
      value: data.total_department_admins,
      icon: ShieldCheck,
    },
    {
      label: "Active Lecturers",
      value: data.total_lecturers,
      icon: Users,
    },
    {
      label: "Registered Students",
      value: data.total_students,
      icon: GraduationCap,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
            Institutional Analytics
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            System Reports
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Overall institutional statistics and system summary.
          </p>
        </div>

        <button
          onClick={loadReport}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Report
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <FileBarChart size={23} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Institutional Summary
            </h2>
            <p className="text-sm text-slate-500">
              Live totals from the SAMS database
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {reportItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 bg-slate-50 p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {item.label}
                  </p>
                  <Icon size={21} className="text-blue-600" />
                </div>

                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {loading ? "—" : item.value.toLocaleString()}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-slate-400">
        Report data is retrieved directly from the SAMS backend.
      </p>
    </div>
  );
}
