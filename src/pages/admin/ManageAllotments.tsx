import { useEffect, useState, useCallback } from "react";
import { Plus, X, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { allotmentApi, Allotment } from "@/api/allotmentApi";

const PAGE_SIZE = 50;

const inputCls =
  "w-full px-3 py-2 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50";

const FORM_FIELDS: {
  name: keyof Allotment;
  label: string;
  type?: string;
  required?: boolean;
}[] = [
  { name: "studentName", label: "Student Name", required: true },
  { name: "exam", label: "Exam", required: true },
  { name: "collegeProgramCode", label: "College Program Code", required: true },
  { name: "rank", label: "Rank", type: "number", required: true },
  { name: "scoreOrPercentile", label: "Score / Percentile" },
  { name: "category", label: "Category" },
  { name: "allotedCategory", label: "Allotted Category" },
  { name: "gender", label: "Gender" },
  { name: "region", label: "Region" },
  { name: "phase", label: "Phase", required: true },
  { name: "year", label: "Year", type: "number", required: true },
];

const ManageAllotments = () => {
  const [allotments, setAllotments] = useState<Allotment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const [collegeCode, setCollegeCode] = useState("");
  const [programCode, setProgramCode] = useState("");
  const [filters, setFilters] = useState({ college: "", program: "" });

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset } = useForm<Partial<Allotment>>();

  const fetchAllotments = useCallback(async () => {
    const { college, program } = filters;
    const params = { page, size: PAGE_SIZE };

    try {
      setLoading(true);
      const res =
        college && program
          ? await allotmentApi.getByCollegeAndBranch(college, program, params)
          : college
            ? await allotmentApi.getByCollege(college, params)
            : program
              ? await allotmentApi.getByBranch(program, params)
              : await allotmentApi.getAll(params);

      setAllotments(res.data.content ?? []);
      setTotalPages(Math.max(1, res.data.totalPages ?? 1));
      setTotalElements(res.data.totalElements ?? 0);
    } catch (err: any) {
      setAllotments([]);
      setTotalPages(1);
      setTotalElements(0);
      toast.error(err?.response?.data?.message || "Failed to load allotments");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchAllotments();
  }, [fetchAllotments]);

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    setFilters({ college: collegeCode.trim(), program: programCode.trim() });
  };

  const clearFilters = () => {
    setCollegeCode("");
    setProgramCode("");
    setPage(0);
    setFilters({ college: "", program: "" });
  };

  const onSubmit = async (data: Partial<Allotment>) => {
    const payload: Partial<Allotment> = {
      ...data,
      rank: Number(data.rank),
      year: Number(data.year),
    };

    try {
      setSaving(true);
      await allotmentApi.create(payload);
      toast.success("Allotment added");
      setModalOpen(false);
      fetchAllotments();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const hasFilters = !!(filters.college || filters.program);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-foreground">Manage Allotments</h1>
        <button
          onClick={() => {
            reset({});
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg btn-gradient text-sm"
        >
          <Plus className="w-4 h-4" /> Add Allotment
        </button>
      </div>

      <form
        onSubmit={applyFilters}
        className="flex flex-wrap items-center gap-3"
      >
        <input
          value={collegeCode}
          onChange={(e) => setCollegeCode(e.target.value)}
          placeholder="College code"
          className={`${inputCls} max-w-[200px]`}
        />
        <input
          value={programCode}
          onChange={(e) => setProgramCode(e.target.value)}
          placeholder="College program code"
          className={`${inputCls} max-w-[260px]`}
        />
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
                {[
                  "Student",
                  "Rank",
                  "Score",
                  "Exam",
                  "Year",
                  "Phase",
                  "Program Code",
                  "Category",
                  "Allotted",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-muted-foreground">
                    Loading...
                  </td>
                </tr>
              ) : allotments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-muted-foreground">
                    No allotments found
                  </td>
                </tr>
              ) : (
                allotments.map((a, i) => (
                  <tr
                    key={a.id ?? `${a.studentName}-${a.collegeProgramCode}-${i}`}
                    className="border-b border-border/30 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3 text-foreground">{a.studentName}</td>
                    <td className="px-4 py-3 font-mono text-foreground">{a.rank}</td>
                    <td className="px-4 py-3 font-mono text-accent">{a.scoreOrPercentile}</td>
                    <td className="px-4 py-3 text-muted-foreground">{a.exam}</td>
                    <td className="px-4 py-3 text-muted-foreground">{a.year}</td>
                    <td className="px-4 py-3 text-muted-foreground">{a.phase}</td>
                    <td className="px-4 py-3 font-mono text-foreground">{a.collegeProgramCode}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-accent/10 text-accent text-xs font-medium">
                        {a.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{a.allotedCategory}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-border/50 text-xs text-muted-foreground">
          <span>{totalElements} allotments</span>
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
              <h2 className="text-lg font-semibold text-foreground">Add Allotment</h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FORM_FIELDS.map((f) => (
                  <div key={f.name}>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">
                      {f.label}
                    </label>
                    <input
                      type={f.type ?? "text"}
                      {...register(f.name as any, { required: f.required })}
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-lg btn-gradient text-sm mt-2 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Create"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAllotments;
