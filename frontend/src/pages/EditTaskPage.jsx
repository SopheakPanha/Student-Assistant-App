import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import TaskForm from '../components/TaskForm.jsx';
import { deleteTask, fetchTaskById, updateTask } from '../services/taskService.js';
import {
  buildTaskPayload,
  createEmptyTaskValues,
  normalizeTaskToFormValues,
} from '../utils/taskHelpers.js';

function EditTaskPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState(createEmptyTaskValues());
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTask = async () => {
      try {
        const response = await fetchTaskById(taskId);
        setValues(normalizeTaskToFormValues(response.task));
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadTask();
  }, [taskId]);

  const handleChange = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await updateTask(taskId, buildTaskPayload(values));
      navigate('/tasks');
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm('Delete this task permanently?');

    if (!confirmed) {
      return;
    }

    try {
      await deleteTask(taskId);
      navigate('/tasks');
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  if (isLoading) {
    return <div className="page-shell centered">Loading task...</div>;
  }

  return (
    <section className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Task editor</p>
          <h2>Update your task</h2>
          <p className="muted">Refine the plan, adjust timing, and keep supporting details current.</p>
        </div>
      </div>

      <TaskForm
        values={values}
        onChange={handleChange}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        error={error}
        submitLabel="Save changes"
        onDelete={handleDelete}
        isEditing
      />
    </section>
  );
}

export default EditTaskPage;
