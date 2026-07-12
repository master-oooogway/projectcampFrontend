import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, Trash2, Save, X as XIcon } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import Modal from "../components/Modal";
import { CardSkeleton } from "../components/Skeleton";
import { ErrorState } from "../components/EmptyState";
import { getNoteById, updateNote, deleteNote } from "../api/notes";
import { getProjectMembers } from "../api/projects";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import { isNonEmpty } from "../utils/validators";
import { getErrorMessage, formatDateTime, initials } from "../utils/format";

export default function NoteDetail() {
  const { projectId, noteId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const { user } = useAuth();
  const [note, setNote] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [noteRes, membersRes] = await Promise.all([
        getNoteById(projectId, noteId),
        getProjectMembers(projectId),
      ]);
      setNote(noteRes.data.data);
      setMembers(membersRes.data.data || []);
      setContent(noteRes.data.data.content);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load this note."));
    } finally {
      setLoading(false);
    }
  };

  const currentMembership = members.find((m) => m.user?._id === user?._id);
  const canDeleteNote = ["admin", "project_admin"].includes(currentMembership?.role);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, noteId]);

  const handleSave = async () => {
    if (!isNonEmpty(content)) return;
    setSaving(true);
    try {
      const { data } = await updateNote(projectId, noteId, { content });
      setNote(data.data);
      toast.success("Note updated.");
      setEditing(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update the note."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteNote(projectId, noteId);
      toast.success("Note deleted.");
      navigate(`/projects/${projectId}/notes`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete the note."));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64" />
        <CardSkeleton />
      </div>
    );
  }

  if (error || !note) {
    return <ErrorState message={error} onRetry={load} />;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Note"
        title={`By ${note.createdBy?.username || "Unknown"}`}
        description={`Created ${formatDateTime(note.createdAt)}`}
        actions={
          !editing && (
            <>
              <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>
                Edit
              </Button>
              {canDeleteNote && (
                <Button variant="danger" icon={Trash2} onClick={() => setDeleteOpen(true)}>
                  Delete
                </Button>
              )}
            </>
          )
        }
      />

      <div className="card p-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
            {initials(note.createdBy?.username)}
          </span>
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              {note.createdBy?.username || "Unknown"}
            </p>
            <p className="text-xs text-slate-400">{formatDateTime(note.updatedAt)}</p>
          </div>
        </div>

        {editing ? (
          <div className="space-y-3">
            <textarea
              rows={6}
              autoFocus
              className="input resize-none"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                icon={XIcon}
                onClick={() => {
                  setContent(note.content);
                  setEditing(false);
                }}
              >
                Cancel
              </Button>
              <Button icon={Save} loading={saving} onClick={handleSave}>
                Save
              </Button>
            </div>
          </div>
        ) : (
          <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
            {note.content}
          </p>
        )}
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete this note?"
        description="This can't be undone."
        size="sm"
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Delete note
          </Button>
        </div>
      </Modal>
    </div>
  );
}
