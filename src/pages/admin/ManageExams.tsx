import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  adminExamApi,
  AdminExam,
  AdminState,
} from "@/api/adminExamApi";

const PAGE_SIZE = 10;

const inputCls =
  "w-full px-3 py-2 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50";

const thCls =
  "px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase";

type Tab = "exams" | "states";

const ManageExams = () => {
  const [tab, setTab] = useState<Tab>("exams");

  const [exams, setExams] = useState<AdminExam[]>([]);
  const [states, setStates] = useState<AdminState[]>([]);
  const [allStates, setAllStates] = useState<AdminState[]>([]);
  const [stateFilter, setStateFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminExam | AdminState | null>(null);
  const [deleteCode, setDeleteCode] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset } = useForm<
    Partial<AdminExam & AdminState>
  >();

  const isExams = tab === "exams";

  const fetchAllStates = useCallback(async () => {
    try {
      const res = await adminExamApi.getStates({ page: 0, size: 200 });
      setAllStates(res.data.content ?? []);
    } catch {
      toast.error("Failed to fetch states");
    }
  }, []);

  useEffect(() => {
    fetchAllStates();
  }, [fetchAllStates]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = isExams
        ? await adminExamApi.getExams({
            stateCode: stateFilter || undefined,
            page,
            size: PAGE_SIZE,
          })
        : await adminExamApi.getStates({ page, size: PAGE_SIZE });

      if (isExams) setExams((res.data.content as AdminExam[]) ?? []);
      else setStates((res.data.content as AdminState[]) ?? []);

      setTotalPages(Math.max(1, res.data.totalPages ?? 1));
      setTotalElements(res.data.totalElements ?? 0);
    } catch {
      toast.error(`Failed to fetch ${tab}`);
    } finally {
      setLoading(false);
    }
  }, [isExams, tab, stateFilter, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const switchTab = (t: Tab) => {
    setTab(t);
    setPage(0);
  };

  const openAdd = () => {
    setEditing(null);
    reset({
      examCode: "",
      examName: "",
      conductingAuthority: "",
      stateCode: stateFilter || allStates[0]?.stateCode || "",
      stateName: "",
    });
    setModalOpen(true);
  };

  const openEdit = (item: AdminExam | AdminState) => {
    setEditing(item);
    reset(item);
    setModalOpen(true);
  };

  const onSubmit = async (data: Partial<AdminExam & AdminState>) => {
    try {
      setSaving(true);
      if (isExams) {
        const payload: AdminExam = {
          examCode: data.examCode ?? "",
          examName: data.examName ?? "",
          conductingAuthority: data.conductingAuthority ?? "",
          stateCode: data.stateCode ?? "",
        };
        if (editing) {
          await adminExamApi.updateExam(
            (editing as AdminExam).examCode,
            payload,
          );
        } else {
          await adminExamApi.createExam(payload);
        }
      } else {
        const payload: AdminState = {
          stateCode: data.stateCode ?? "",
          stateName: data.stateName ?? "",
        };
        if (editing) {
          await adminExamApi.updateState(
            (editing as AdminState).stateCode,
            payload,
          );
        } else {
          await adminExamApi.createState(payload);
        }
        fetchAllStates();
      }
      toast.success(
        `${isExams ? "Exam" : "State"} ${editing ? "updated" : "added"}`,
      );
      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteCode) return;
    try {
      if (isExams) await adminExamApi.deleteExam(deleteCode);
      else {
        await adminExamApi.deleteState(deleteCode);
        fetchAllStates();
      }
      toast.success(`${isExams ? "Exam" : "State"} deleted`);
      const count = isExams ? exams.length : states.length;
      if (count === 1 && page > 0) setPage(page - 1);
      else fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Delete failed");
    }
    setDeleteCode(null);
  };

  const label = isExams ? "Exam" : "State";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-foreground">Manage Exams</h1>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg btn-gradient text-sm"
        >
          <Plus className="w-4 h-4" /> Add {label}
        </button>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="inline-flex rounded-lg bg-secondary p-1">
          {(["exams", "states"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => switchTab(t)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
                tab === t
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {isExams && (
          <select
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setPage(0);
            }}
            className={`${inputCls} max-w-xs`}
          >
            <option value="">All States</option>
            {allStates.map((s) => (
              <option key={s.stateCode} value={s.stateCode}>
                {s.stateName}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50">
                {(isExams
                  ? ["Code", "Name", "Conducting Authority", "State"]
                  : ["Code", "Name"]
                ).map((h) => (
                  <th key={h} className={thCls}>
                    {h}
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                    Loading...
                  </td>
                </tr>
              ) : (isExams ? exams : states).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                    No {tab} found
                  </td>
                </tr>
              ) : isExams ? (
                exams.map((e) => (
                  <tr
                    key={e.examCode}
                    className="border-b border-border/30 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-foreground">{e.examCode}</td>
                    <td className="px-4 py-3 text-foreground">{e.examName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{e.conductingAuthority}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-accent/10 text-accent text-xs font-medium">
                        {e.stateName ?? e.stateCode}
                      </span>
                    </td>
                    <RowActions
                      onEdit={() => openEdit(e)}
                      onDelete={() => setDeleteCode(e.examCode)}
                    />
                  </tr>
                ))
              ) : (
                states.map((s) => (
                  <tr
                    key={s.stateCode}
                    className="border-b border-border/30 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-foreground">{s.stateCode}</td>
                    <td className="px-4 py-3 text-foreground">{s.stateName}</td>
                    <RowActions
                      onEdit={() => openEdit(s)}
                      onDelete={() => setDeleteCode(s.stateCode)}
                    />
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-border/50 text-xs text-muted-foreground">
          <span>
            {totalElements} {tab}
          </span>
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
            className="glass-card p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                {editing ? `Edit ${label}` : `Add ${label}`}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              {isExams ? (
                <>
                  <Field label="Exam Code">
                    <input
                      readOnly={!!editing}
                      {...register("examCode", { required: true })}
                      placeholder="TGICET"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Exam Name">
                    <input
                      {...register("examName", { required: true })}
                      placeholder="Enter exam name"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Conducting Authority">
                    <input
                      {...register("conductingAuthority", { required: true })}
                      placeholder="Enter conducting authority"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="State">
                    <select
                      {...register("stateCode", { required: true })}
                      className={inputCls}
                    >
                      {allStates.map((s) => (
                        <option key={s.stateCode} value={s.stateCode}>
                          {s.stateName}
                        </option>
                      ))}
                    </select>
                  </Field>
                </>
              ) : (
                <>
                  <Field label="State Code">
                    <input
                      readOnly={!!editing}
                      {...register("stateCode", { required: true })}
                      placeholder="TG"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="State Name">
                    <input
                      {...register("stateName", { required: true })}
                      placeholder="Telangana"
                      className={inputCls}
                    />
                  </Field>
                </>
              )}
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
            <h3 className="text-lg font-semibold text-foreground mb-1">Delete {label}?</h3>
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

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div>
    <label className="text-xs font-medium text-muted-foreground mb-1 block">
      {label}
    </label>
    {children}
  </div>
);

const RowActions = ({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) => (
  <td className="px-4 py-3 text-right">
    <button
      onClick={onEdit}
      className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
    >
      <Pencil className="w-3.5 h-3.5" />
    </button>
    <button
      onClick={onDelete}
      className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive ml-1"
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  </td>
);

export default ManageExams;
