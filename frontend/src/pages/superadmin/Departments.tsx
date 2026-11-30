
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Building2,
  Plus,
  RefreshCw,
  Search,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface Department {
  id: number;
  name: string;
  code: string;
}

const API_URL = "http://localhost:5000/api";

export default function Departments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/departments`, {
        headers,
      });

      const data = response.data;
      const records = Array.isArray(data)
        ? data
        : data.departments || data.data || [];

      setDepartments(records);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to load departments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !code.trim()) {
      setError("Department name and code are required.");
      return;
    }

    try {
      setSaving(true);

      await axios.post(
        `${API_URL}/departments`,
        {
          name: name.trim(),
          code: code.trim().toUpperCase(),
        },
        { headers }
      );

      setName("");
      setCode("");
      setSuccess("Department added successfully.");
      await loadDepartments();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to add department."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredDepartments = departments.filter((department) => {
    const query = search.toLowerCase();

    return (
      department.name.toLowerCase().includes(query) ||
      department.code.toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
          Super Administration
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Department Management
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Create and manage departments within the institution.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-1">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Plus size={21} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Add Department
              </h2>
              <p className="text-xs text-slate-500">
                Register a new department
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Department Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Electrical and Electronics Engineering"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Department Code
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. EEE"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm uppercase outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
              <p className="mt-1 text-xs text-slate-400">
                Use a short, unique code for the department.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={17} />
              {saving ? "Adding Department..." : "Add Department"}
            </button>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-slate-900">
                Registered Departments
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {departments.length} department(s) registered
              </p>
            </div>

            <button
              type="button"
              onClick={loadDepartments}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          <div className="border-b border-slate-100 p-4">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search departments..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading departments...
            </div>
          ) : filteredDepartments.length === 0 ? (
            <div className="p-12 text-center">
              <Building2
                size={35}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="font-semibold text-slate-700">
                {departments.length === 0
                  ? "No departments registered"
                  : "No matching departments"}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Add a department using the form.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">#</th>
                    <th className="px-5 py-4 font-semibold">
                      Department Name
                    </th>
                    <th className="px-5 py-4 font-semibold">
                      Code
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDepartments.map((department, index) => (
                    <tr
                      key={department.id}
                      className="transition hover:bg-slate-50"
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
