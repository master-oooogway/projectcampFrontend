import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import { ErrorState, EmptyState } from "../components/EmptyState";
import { RowSkeleton } from "../components/Skeleton";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../utils/format";
import { getAllProjectMembers } from "../api/projects";

export default function AllMembers() {
  const toast = useToast();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getAllProjectMembers();
      setMembers(data.data || []);
    } catch (err) {
      const message = getErrorMessage(err, "Could not load members.");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Members"
        description="All registered members across projects, with their current project."
      />

      {loading ? (
        <RowSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : members.length === 0 ? (
        <EmptyState
          title="No members yet"
          description="Members will appear here once added to a project."
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500 dark:border-ink-700 dark:text-slate-400">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Currently working project</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m, idx) => (
                <tr
                  key={`${m.userId || "u"}-${m.projectId || "p"}-${idx}`}
                  className="border-b border-slate-50 last:border-0 dark:border-ink-800"
                >
                  <td className="px-5 py-3">
                    <div className="font-medium text-slate-900 dark:text-white">
                      {m.name || "Unknown"}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="text-slate-700 dark:text-slate-200">{m.email}</div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="text-slate-700 dark:text-slate-200">
                      {m.projectName || "—"}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

