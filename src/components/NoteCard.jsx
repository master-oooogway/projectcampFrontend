import { Link, useParams } from "react-router-dom";
import { StickyNote } from "lucide-react";
import { formatDate } from "../utils/format";

export default function NoteCard({ note }) {
  const { projectId } = useParams();

  return (
    <Link
      to={`/projects/${projectId}/notes/${note._id}`}
      className="card flex flex-col gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-glow"
    >
      <div className="flex items-center gap-2 text-camp-teal">
        <StickyNote size={16} />
        <span className="text-xs font-medium uppercase tracking-wide">Note</span>
      </div>
      <p className="line-clamp-3 text-sm text-slate-700 dark:text-slate-300">{note.content}</p>
      <div className="mt-auto flex items-center justify-between pt-1 text-xs text-slate-400">
        <span>{note.createdBy?.username || "Unknown"}</span>
        <span>{formatDate(note.createdAt)}</span>
      </div>
    </Link>
  );
}
