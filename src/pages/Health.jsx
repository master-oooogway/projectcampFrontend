import { useEffect, useState } from "react";
import { Activity, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import { getHealthStatus } from "../api/health";
import { formatDateTime } from "../utils/format";

export default function Health() {
  const [status, setStatus] = useState("checking"); // checking | up | down
  const [checkedAt, setCheckedAt] = useState(null);
  const [detail, setDetail] = useState("");

  const check = async () => {
    setStatus("checking");
    try {
      const { data } = await getHealthStatus();
      setStatus("up");
      setDetail(data?.message || "API is responding normally.");
    } catch (err) {
      setStatus("down");
      setDetail(err?.message || "The API did not respond.");
    } finally {
      setCheckedAt(new Date());
    }
  };

  useEffect(() => {
    check();
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="System"
        title="Health & status"
        description="Live status of the Project Camp API."
        actions={
          <Button variant="secondary" icon={RefreshCw} onClick={check}>
            Recheck
          </Button>
        }
      />

      <div className="card flex flex-col items-center gap-4 px-6 py-14 text-center">
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-full ${
            status === "up"
              ? "bg-emerald-50 text-emerald-500 dark:bg-emerald-900/30 dark:text-emerald-300"
              : status === "down"
              ? "bg-rose-50 text-rose-500 dark:bg-rose-900/20 dark:text-rose-300"
              : "bg-brand-50 text-brand-500 dark:bg-brand-900/30 dark:text-brand-300"
          }`}
        >
          {status === "up" ? (
            <CheckCircle2 size={30} />
          ) : status === "down" ? (
            <XCircle size={30} />
          ) : (
            <Activity size={30} className="animate-pulse" />
          )}
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {status === "up" ? "All systems go" : status === "down" ? "API unreachable" : "Checking..."}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{detail}</p>
        </div>
        {checkedAt && (
          <p className="text-xs text-slate-400">Last checked {formatDateTime(checkedAt)}</p>
        )}
      </div>
    </div>
  );
}
