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
import { collegeApi } from "@/api/collegeApi";
import { CollegeDetails } from "@/types/college";

const PAGE_SIZE = 10;

const SELECTS: { name: keyof CollegeDetails; label: string; options: string[] }[] = [
  { name: "collegeType", label: "College Type", options: ["GOVT", "PVT", "SF", "UNIVERSITY"] },
  { name: "coEducationType", label: "Co-Education", options: ["BOYS", "GIRLS", "CO_ED"] },
  { name: "minorityStatus", label: "Minority Status", options: ["NA", "MUSLIM", "CHRISTIAN"] },
  { name: "aidedStatus", label: "Aided Status", options: ["AIDED", "UNAIDED"] },
  { name: "hostelAvailability", label: "Hostel", options: ["NA", "BOYS", "GIRLS", "BOTH"] },
];

const TEXT_FIELDS: {
  name: keyof CollegeDetails;
  label: string;
  type?: string;
  required?: boolean;
}[] = [
  { name: "collegeCode", label: "College Code", required: true },
  { name: "collegeName", label: "College Name", required: true },
  { name: "affiliatedUniversity", label: "Affiliated University" },
  { name: "establishmentYear", label: "Establishment Year", type: "number" },
  { name: "address", label: "Address" },
  { name: "city", label: "City" },
  { name: "district", label: "District" },
  { name: "stateName", label: "State" },
  { name: "phone", label: "Phone" },
  { name: "email", label: "Email", type: "email" },
  { name: "website", label: "Website" },
  { name: "latitude", label: "Latitude", type: "number" },
  { name: "longitude", label: "Longitude", type: "number" },
];

const inputCls =
  "w-full px-3 py-2 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50";

const ManageColleges = () => {
  const [colleges, setColleges] = useState<CollegeDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CollegeDetails | null>(null);
  const [deleteCode, setDeleteCode] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset } = useForm<Partial<CollegeDetails>>();

  // debounce search input
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(keyword.trim());
      setPage(0);
    }, 400);
    return () => clearTimeout(t);
  }, [keyword]);

  const fetchColleges = useCallback(async () => {
    try {
      setLoading(true);
      const res = await collegeApi.getAdminColleges({
        keyword: search || undefined,
        page,
        size: PAGE_SIZE,
      });
      setColleges(res.data.content ?? []);
      setTotalPages(Math.max(1, res.data.totalPages ?? 1));
      setTotalElements(res.data.totalElements ?? 0);
    } catch {
      toast.error("Failed to fetch colleges");
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchColleges();
  }, [fetchColleges]);

  const openAdd = () => {
    setEditing(null);
    reset({
      collegeType: "GOVT",
      coEducationType: "CO_ED",
      minorityStatus: "NA",
      aidedStatus: "UNAIDED",
      hostelAvailability: "NA",
    });
    setModalOpen(true);
  };

  const openEdit = (c: CollegeDetails) => {
    setEditing(c);
    reset(c);
    setModalOpen(true);
  };

  const onSubmit = async (data: Partial<CollegeDetails>) => {
    const payload: Partial<CollegeDetails> = {
      ...data,
      establishmentYear: data.establishmentYear
        ? Number(data.establishmentYear)
        : undefined,
      latitude: data.latitude ? Number(data.latitude) : undefined,
      longitude: data.longitude ? Number(data.longitude) : undefined,
    };
    delete payload.programs;

    try {
      setSaving(true);
      if (editing) {
        await collegeApi.update(payload);
        toast.success("College updated");
      } else {
        await collegeApi.create(payload);
        toast.success("College added");
      }
      setModalOpen(false);
      fetchColleges();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteCode) return;
    try {
      await collegeApi.delete(deleteCode);
      toast.success("College deleted");
      if (colleges.length === 1 && page > 0) setPage(page - 1);
      else fetchColleges();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Delete failed");
    }
    setDeleteCode(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-foreground">Manage Colleges</h1>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg btn-gradient text-sm"
        >
          <Plus className="w-4 h-4" /> Add College
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search colleges..."
          className={`${inputCls} pl-9`}
        />
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50">
                {["Code", "Name", "Type", "University", "City", "Programs"].map(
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
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    Loading...
                  </td>
                </tr>
              ) : colleges.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    No colleges found
                  </td>
                </tr>
              ) : (
                colleges.map((c) => (
                  <tr
                    key={c.collegeCode}
                    className="border-b border-border/30 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-foreground">{c.collegeCode}</td>
                    <td className="px-4 py-3 text-foreground">{c.collegeName}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-accent/10 text-accent text-xs font-medium">
                        {c.collegeType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{c.affiliatedUniversity}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.city}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.programs?.length ?? 0}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openEdit(c)}
                        className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteCode(c.collegeCode)}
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
          <span>{totalElements} colleges</span>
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

      {/* Add / Edit modal */}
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
                {editing ? "Edit College" : "Add College"}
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
                      readOnly={!!editing && f.name === "collegeCode"}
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

      {/* Delete confirmation */}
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
            <h3 className="text-lg font-semibold text-foreground mb-1">Delete College?</h3>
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

export default ManageColleges;
