import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { adminProgramApi, CollegeProgramAdmin } from "@/api/adminProgramApi";

const PAGE_SIZE = 50;

const inputCls =
  "w-full px-3 py-2 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50";

const TEXT_FIELDS: {
  name: keyof CollegeProgramAdmin;
  label: string;
  type?: string;
  required?: boolean;
  lockOnEdit?: boolean;
}[] = [
  { name: "collegeProgramCode", label: "College Program Code", required: true, lockOnEdit: true },
  { name: "collegeCode", label: "College Code", required: true },
  { name: "examCode", label: "Exam Code", required: true },
  { name: "courseCode", label: "Course Code", required: true },
  { name: "intake", label: "Intake", type: "number" },
  { name: "fee", label: "Fee", type: "number" },
  { name: "affiliatedUniversity", label: "Affiliated University" },
  { name: "phoneNumber", label: "Phone Number" },
  { name: "email", label: "Email", type: "email" },
  { name: "website", label: "Website" },
];

const SELECTS: { name: keyof CollegeProgramAdmin; label: string; options: string[] }[] = [
  { name: "region", label: "Region", options: ["OU", "JNTU", "SU"] },
  { name: "collegeType", label: "College Type", options: ["GOVT", "PVT", "SF", "UNIVERSITY"] },
  { name: "minorityStatus", label: "Minority Status", options: ["NA", "MUSLIM", "CHRISTIAN"] },
  { name: "aidedStatus", label: "Aided Status", options: ["AIDED", "UNAIDED"] },
  { name: "hostelAvailability", label: "Hostel", options: ["NA", "BOYS", "GIRLS", "BOTH"] },
];

const EMPTY_FILTERS = { collegeCode: "", examCode: "", courseCode: "" };

const ManageBranches = () => {
  const [programs, setPrograms] = useState<CollegeProgramAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CollegeProgramAdmin | null>(null);
  const [deleteCode, setDeleteCode] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset } =
    useForm<Partial<CollegeProgramAdmin>>();

  const fetchPrograms = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminProgramApi.getAll({
        collegeCode: filters.collegeCode || undefined,
        examCode: filters.examCode || undefined,
        courseCode: filters.courseCode || undefined,
        page,
        size: PAGE_SIZE,
      });
      setPrograms(res.data.content ?? []);
      setTotalPages(Math.max(1, res.data.totalPages ?? 1));
      setTotalElements(res.data.totalElements ?? 0);
    } catch {
      toast.error("Failed to fetch branches");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    setFilters({
      collegeCode: draft.collegeCode.trim(),
      examCode: draft.examCode.trim(),
      courseCode: draft.courseCode.trim(),
    });
  };

  const clearFilters = () => {
    setDraft(EMPTY_FILTERS);
    setPage(0);
    setFilters(EMPTY_FILTERS);
  };

  const openAdd = () => {
    setEditing(null);
    reset({
      region: "OU",
      collegeType: "GOVT",
      minorityStatus: "NA",
      aidedStatus: "UNAIDED",
      hostelAvailability: "NA",
      selfFinance: false,
    });
    setModalOpen(true);
  };

  const openEdit = (p: CollegeProgramAdmin) => {
    setEditing(p);
    reset(p);
    setModalOpen(true);
  };

  const onSubmit = async (data: Partial<CollegeProgramAdmin>) => {
    const payload: Partial<CollegeProgramAdmin> = {
      collegeProgramCode: data.collegeProgramCode,
      collegeCode: data.collegeCode,
      examCode: data.examCode,
      courseCode: data.courseCode,
      intake: data.intake ? Number(data.intake) : undefined,
      fee: data.fee ? Number(data.fee) : undefined,
      selfFinance: !!data.selfFinance,
      affiliatedUniversity: data.affiliatedUniversity,
      region: data.region,
      minorityStatus: data.minorityStatus,
      collegeType: data.collegeType,
      aidedStatus: data.aidedStatus,
      hostelAvailability: data.hostelAvailability,
      phoneNumber: data.phoneNumber,
      email: data.email,
      website: data.website,
    };

    try {
      setSaving(true);
      if (editing) {
        await adminProgramApi.update(editing.collegeProgramCode, payload);
        toast.success("Branch updated");
      } else {
        await adminProgramApi.create(payload);
        toast.success("Branch added");
      }
      setModalOpen(false);
      fetchPrograms();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteCode) return;
    try {
      await adminProgramApi.delete(deleteCode);
      toast.success("Branch deleted");
      if (programs.length === 1 && page > 0) setPage(page - 1);
      else fetchPrograms();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Delete failed");
    }
    setDeleteCode(null);
  };

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-foreground">Manage Branches</h1>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg btn-gradient text-sm"
        >
          <Plus className="w-4 h-4" /> Add Branch
        </button>
      </div>

      <form onSubmit={applyFilters} className="flex flex-wrap items-center gap-3">
        {(
          [
            ["collegeCode", "College code"],
            ["examCode", "Exam code"],
            ["courseCode", "Course code"],
          ] as const
        ).map(([key, placeholder]) => (
          <input
            key={key}
            value={draft[key]}
            onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
            placeholder={placeholder}
            className={`${inputCls} max-w-[200px]`}
          />
        ))}
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors"
        >
          <Search className="w-4 h-4" /> Filter
        </button>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Clear
          </button>
        )}
      </form>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50">
                {["Program Code", "College", "Exam", "Course", "Intake", "Fee", "Type"].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase"
                    >
                      {h}
                    </th>
                  ),
                )}
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                    Loading...
                  </td>
                </tr>
              ) : programs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                    No branches found
                  </td>
                </tr>
              ) : (
                programs.map((p) => (
                  <tr
                    key={p.collegeProgramCode}
                    className="border-b border-border/30 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-foreground">{p.collegeProgramCode}</td>
                    <td className="px-4 py-3 text-foreground">
                      {p.collegeName ?? p.collegeCode}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{p.examName ?? p.examCode}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {p.courseName ?? p.courseCode}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{p.intake}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {p.fee != null ? `₹${p.fee.toLocaleString()}` : ""}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-accent/10 text-accent text-xs font-medium">
                        {p.collegeType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteCode(p.collegeProgramCode)}
                        className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-border/50 text-xs text-muted-foreground">
          <span>{totalElements} branches</span>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
              className="p-1.5 rounded-md hover:bg-muted disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span>
              Page {page + 1} of {totalPages}
            </span>
            <button
              disabled={page + 1 >= totalPages}
              onClick={() => setPage(page + 1)}
              className="p-1.5 rounded-md hover:bg-muted disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="glass-card p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                {editing ? "Edit Branch" : "Add Branch"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TEXT_FIELDS.map((f) => (
                  <div key={f.name}>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">
                      {f.label}
                    </label>
                    <input
                      type={f.type ?? "text"}
                      step={f.type === "number" ? "any" : undefined}
                      readOnly={!!editing && f.lockOnEdit}
                      {...register(f.name as any, { required: f.required })}
                      className={inputCls}
                    />
                  </div>
                ))}
                {SELECTS.map((f) => (
                  <div key={f.name}>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">
                      {f.label}
                    </label>
                    <select {...register(f.name as any)} className={inputCls}>
                      {f.options.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" {...register("selfFinance")} />
                Self Finance
              </label>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-lg btn-gradient text-sm mt-2 disabled:opacity-60"
              >
                {saving ? "Saving..." : editing ? "Update" : "Create"}
              </button>
            </form>
          </div>
        </div>
      )}

      {deleteCode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm"
          onClick={() => setDeleteCode(null)}
        >
          <div
            className="glass-card p-6 w-full max-w-sm mx-4 text-center animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <Trash2 className="w-10 h-10 text-destructive mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-foreground mb-1">Delete Branch?</h3>
            <p className="text-sm text-muted-foreground mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteCode(null)}
                className="flex-1 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:bg-destructive/90 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBranches;
