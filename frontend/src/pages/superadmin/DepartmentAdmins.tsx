
import { useEffect, useState } from "react";
import axios from "axios";
import {
  UserPlus,
  Users,
  Building2,
  Mail,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Pencil,
  Trash2,
  Power,
  X,
  Copy,
  KeyRound,
} from "lucide-react";

interface Department {
  id: number;
  name: string;
  code: string;
}

interface DepartmentAdmin {
  id: number;
  full_name: string;
  email: string;
  department_id: number;
  department_name: string;
  department_code: string;
  is_active: number;
}

const API_URL = "http://localhost:5000/api";

export default function DepartmentAdmins() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [admins, setAdmins] = useState<DepartmentAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [setupLink, setSetupLink] = useState("");

  const [editingAdmin, setEditingAdmin] =
    useState<DepartmentAdmin | null>(null);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    department_id: "",
  });

  const [editForm, setEditForm] = useState({
    full_name: "",
    email: "",
    department_id: "",
  });

  const token = localStorage.getItem("token");

  const api = axios.create({
    baseURL: API_URL,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [departmentResponse, adminResponse] = await Promise.all([
        api.get("/departments"),
        api.get("/department-admins"),
      ]);

      const departmentData =
        departmentResponse.data.departments ??
        departmentResponse.data.data ??
        departmentResponse.data;

      const adminData = adminResponse.data.administrators;

      setDepartments(
        Array.isArray(departmentData) ? departmentData : []
      );

      setAdmins(
        Array.isArray(adminData) ? adminData : []
      );
    } catch (err: any) {
      console.error("LOAD DEPARTMENT ADMINS ERROR:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load departments and administrators."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSetupLink("");

    if (!form.full_name.trim() || !form.email.trim() || !form.department_id) {
      setError("Please complete all fields.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/department-admins", {
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        department_id: Number(form.department_id),
      });

      setMessage(response.data.message || "Administrator created successfully.");
      setSetupLink(response.data.setup_link || "");

      setForm({
        full_name: "",
        email: "",
        department_id: "",
      });

      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Failed to create Department Administrator."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (admin: DepartmentAdmin) => {
    setEditingAdmin(admin);

    setEditForm({
      full_name: admin.full_name,
      email: admin.email,
      department_id: String(admin.department_id),
    });

    setMessage("");
    setError("");
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingAdmin) return;

    if (
      !editForm.full_name.trim() ||
      !editForm.email.trim() ||
      !editForm.department_id
    ) {
      setError("Please complete all edit fields.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const response = await api.put(
        `/department-admins/${editingAdmin.id}`,
        {
          full_name: editForm.full_name.trim(),
          email: editForm.email.trim().toLowerCase(),
          department_id: Number(editForm.department_id),
        }
      );

      setMessage(response.data.message || "Administrator updated successfully.");
      setEditingAdmin(null);
      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Failed to update administrator."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (admin: DepartmentAdmin) => {
    const currentlyActive = Number(admin.is_active) === 1;

    const confirmed = window.confirm(
      currentlyActive
        ? `Deactivate ${admin.full_name}? They will no longer be able to log in.`
        : `Activate ${admin.full_name}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/department-admins/${admin.id}/status`,
        {
          is_active: currentlyActive ? 0 : 1,
        }
      );

      setMessage(
        response.data.message ||
        `Administrator ${currentlyActive ? "deactivated" : "activated"} successfully.`
      );

      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Failed to update administrator status."
      );
    }
  };

  const deleteAdmin = async (admin: DepartmentAdmin) => {
    const confirmed = window.confirm(
      `Permanently delete ${admin.full_name} (${admin.email})?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await api.delete(
        `/department-admins/${admin.id}`
      );

      setMessage(
        response.data.message || "Administrator deleted successfully."
      );

      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Failed to delete administrator."
      );
    }
  };

  const activeCount = admins.filter(
    (admin) => Number(admin.is_active) === 1
  ).length;

  const inactiveCount = admins.length - activeCount;

  const copySetupLink = async () => {
    try {
      await navigator.clipboard.writeText(setupLink);
      setMessage("Password setup link copied.");
    } catch {
      setError("Unable to copy link. Please copy it manually.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-700">
            <ShieldCheck size={17} />
            SUPER ADMINISTRATION
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Department Administrators
          </h1>

          <p className="mt-2 text-slate-500">
            Create and manage administrators responsible for individual departments.
          </p>
        </div>

        {/* STATISTICS */}
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              label: "Total Administrators",
              value: admins.length,
              icon: Users,
              color: "text-blue-700 bg-blue-50",
            },
            {
              label: "Active Administrators",
              value: activeCount,
              icon: CheckCircle2,
              color: "text-emerald-700 bg-emerald-50",
            },
            {
              label: "Inactive Administrators",
              value: inactiveCount,
              icon: Power,
              color: "text-amber-700 bg-amber-50",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-3xl font-bold text-slate-900">
                      {stat.value}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={25} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* FEEDBACK */}
        {message && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 size={18} />
            {message}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* PASSWORD SETUP LINK */}
        {setupLink && (
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <div className="flex items-center gap-2 font-semibold text-blue-900">
              <KeyRound size={19} />
              Administrator Password Setup Link
            </div>

            <p className="mt-2 text-sm text-blue-800">
              Share this link securely with the new administrator.
              It expires after 24 hours.
            </p>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                readOnly
                value={setupLink}
                className="min-w-0 flex-1 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm"
              />

              <button
                onClick={copySetupLink}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <Copy size={16} />
                Copy Link
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[380px_1fr]">

          {/* CREATE ADMIN */}
          <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <UserPlus size={22} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Assign Administrator
                </h2>
                <p className="text-sm text-slate-500">
                  Create a department account
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Full Name
                </label>

                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) =>
                    setForm({ ...form, full_name: e.target.value })
                  }
                  placeholder="Enter administrator name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email Address
                </label>

                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="admin@example.com"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Assign Department
                </label>

                <select
                  value={form.department_id}
                  onChange={(e) =>
                    setForm({ ...form, department_id: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  required
                >
                  <option value="">Select department</option>

                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name} ({department.code})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting || departments.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                <UserPlus size={18} />
                {submitting ? "Creating..." : "Create Administrator"}
              </button>
            </form>

            <p className="mt-4 text-xs leading-5 text-slate-500">
              The account receives the Department Admin role. The administrator
              must complete password setup before accessing SAMS.
            </p>
          </section>

          {/* ADMIN TABLE */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-6">
              <div>
                <h2 className="font-bold text-slate-900">
                  Assigned Administrators
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage department administrator accounts
                </p>
              </div>

              <button
                onClick={loadData}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-500">
                Loading administrators...
              </div>
            ) : admins.length === 0 ? (
              <div className="p-12 text-center">
                <Building2 size={35} className="mx-auto mb-3 text-slate-300" />

                <p className="font-semibold text-slate-700">
                  No administrators assigned
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Create the first Department Administrator using the form.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Administrator</th>
                      <th className="px-5 py-4">Department</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {admins.map((admin) => {
                      const active = Number(admin.is_active) === 1;

                      return (
                        <tr key={admin.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900">
                              {admin.full_name}
                            </p>

                            <p className="mt-1 flex items-center gap-1 text-slate-500">
                              <Mail size={13} />
                              {admin.email}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-medium text-slate-800">
                              {admin.department_name || "Not assigned"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {admin.department_code || ""}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                                active
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {active ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                title="Edit administrator"
                                onClick={() => openEdit(admin)}
                                className="rounded-lg border border-blue-200 p-2 text-blue-700 hover:bg-blue-50"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                title={active ? "Deactivate" : "Activate"}
                                onClick={() => toggleStatus(admin)}
                                className={`rounded-lg border p-2 ${
                                  active
                                    ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                    : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                }`}
                              >
                                <Power size={16} />
                              </button>

                              <button
                                title="Delete administrator"
                                onClick={() => deleteAdmin(admin)}
                                className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* EDIT MODAL */}
        {editingAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Edit Administrator
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Update administrator account details.
                  </p>
                </div>

                <button
                  onClick={() => setEditingAdmin(null)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleEdit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Full Name
                  </label>

                  <input
                    value={editForm.full_name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, full_name: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Department
                  </label>

                  <select
                    value={editForm.department_id}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        department_id: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
                    required
                  >
                    <option value="">Select department</option>

                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name} ({department.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingAdmin(null)}
                    className="rounded-xl border border-slate-300 px-5 py-3 font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {submitting ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
