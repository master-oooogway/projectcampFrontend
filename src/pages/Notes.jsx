import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, StickyNote as StickyNoteIcon } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import Modal from "../components/Modal";
import FormField from "../components/FormField";
import NoteCard from "../components/NoteCard";
import { GridSkeleton } from "../components/Skeleton";
import { EmptyState, ErrorState } from "../components/EmptyState";
import { getNotes, createNote } from "../api/notes";
import { useToast } from "../hooks/useToast";
import { isNonEmpty } from "../utils/validators";
import { getErrorMessage } from "../utils/format";

export default function Notes() {
  const { projectId } = useParams();
  const toast = useToast();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [content, setContent] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getNotes(projectId);
      setNotes(data.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load notes."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const openModal = () => {
    setContent("");
    setFormError("");
    setModalOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!isNonEmpty(content)) {
      setFormError("Write something before saving.");
      return;
    }
    setSaving(true);
    try {
      await createNote(projectId, { content });
      toast.success("Note added.");
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not add the note."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Project"
        title="Notes"
        description="Shared context, decisions, and reminders for the team."
        actions={
          <Button icon={Plus} onClick={openModal}>
            New note
          </Button>
        }
      />

      {loading ? (
        <GridSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={StickyNoteIcon}
          title="No notes yet"
          description="Capture a decision, a link, or a reminder for the team."
          action={
            <Button icon={Plus} onClick={openModal}>
              New note
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {notes.map((note) => (
            <NoteCard key={note._id} note={note} />
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New note">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField error={formError}>
            <textarea
              rows={5}
              autoFocus
              className="input resize-none"
              placeholder="Write a note for the team..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save note
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
