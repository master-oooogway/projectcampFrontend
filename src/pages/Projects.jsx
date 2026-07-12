import { useEffect, useState } from "react";
import { Plus, FolderKanban } from "lucide-react";
import PageHeader from "../components/PageHeader";
import ProjectCard from "../components/ProjectCard";
import Button from "../components/Button";
import Modal from "../components/Modal";
import FormField from "../components/FormField";
import Input from "../components/Input";
import { GridSkeleton } from "../components/Skeleton";
import { EmptyState, ErrorState } from "../components/EmptyState";
import { getProjects, createProject } from "../api/projects";
import { useToast } from "../hooks/useToast";
import { isNonEmpty } from "../utils/validators";
import { getErrorMessage } from "../utils/format";

export default function Projects() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getProjects();
      setProjects(data.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load projects."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openModal = () => {
    setForm({ name: "", description: "" });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const next = {};
    if (!isNonEmpty(form.name)) next.name = "Give your project a name.";
    setFormErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await createProject(form);
      toast.success("Project created.");
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not create the project."));
    } finally {
      setSaving(false);
    }
  };

  const normalizedProjects = projects.map((item) => {
    if (item.project) return { ...item.project, role: item.role };
    return item;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Projects"
        description="Every project you can access, in one place."
        actions={
          <Button icon={Plus} onClick={openModal}>
            New project
          </Button>
        }
      />

      {loading ? (
        <GridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Start your first project — you can invite teammates once it's created."
          action={
            <Button icon={Plus} onClick={openModal}>
              Create a project
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {normalizedProjects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create a new project"
        description="You can edit these details anytime from project settings."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Project name" htmlFor="name" error={formErrors.name}>
            <Input
              id="name"
              placeholder="Trailhead redesign"
              value={form.name}
              error={formErrors.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </FormField>
          <FormField label="Description" htmlFor="description">
            <textarea
              id="description"
              rows={3}
              className="input resize-none"
              placeholder="What is this project about?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
