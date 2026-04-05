import { useEffect, useState } from 'react';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';
import { createTask, fetchTasks, toggleTaskStatus } from '../services/taskService.js';
import { buildTaskPayload, createEmptyTaskValues } from '../utils/taskHelpers.js';

const defaultFilters = {
  search: '',
  status: 'all',
  priority: 'all',
  category: 'all',
  due: 'all',
  sortBy: 'dueDate',
  sortOrder: 'asc',
};

const categoryOptions = ['all', 'general', 'coursework', 'study', 'lab', 'career', 'planning'];

function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [formValues, setFormValues] = useState(createEmptyTaskValues());
  const [filters, setFilters] = useState(defaultFilters);
  const [availableCategories, setAvailableCategories] = useState(categoryOptions);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [error, setError] = useState('');

  const loadTasks = async () => {
    try {
      const response = await fetchTasks(filters);
      setTasks(response.tasks);
      setAvailableCategories((current) =>
        [...new Set([...current, ...response.tasks.map((task) => task.category || 'general')])].sort(),
      );
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoading(false);
      setActionBusy(false);
    }
  };

  useEffect(() => {
    if (formValues.category?.trim()) {
      setAvailableCategories((current) =>
        [...new Set([...current, formValues.category.trim().toLowerCase()])].sort(),
      );
    }
  }, [formValues.category]);

  useEffect(() => {
    loadTasks();
  }, [filters]);

  const handleChange = (event) => {
    setFormValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleFilterChange = (event) => {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const setQuickStatusFilter = (nextStatus) => {
    setFilters((current) => ({
      ...current,
      status: nextStatus === 'overdue' ? 'all' : nextStatus,
      due: nextStatus === 'overdue' ? 'overdue' : current.due === 'overdue' ? 'all' : current.due,
    }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await createTask(buildTaskPayload(formValues));
      setFormValues(createEmptyTaskValues());
      await loadTasks();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (taskId) => {
    setActionBusy(true);
    setError('');

    try {
      await toggleTaskStatus(taskId);
      await loadTasks();
    } catch (toggleError) {
      setError(toggleError.message);
      setActionBusy(false);
    }
  };

  if (isLoading) {
    return <div className="page-shell centered">Loading tasks...</div>;
  }

  return (
    <section className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Tasks</p>
          <h2>Plan and track your work</h2>
          <p className="muted">Organize tasks with categories, tags, subtasks, filters, and smarter sorting.</p>
        </div>
      </div>

      {error ? (
        <div className="error-banner error-with-action">
          <span>{error}</span>
          <button className="ghost-button" type="button" onClick={loadTasks}>
            Try again
          </button>
        </div>
      ) : null}

      <section className="quick-filters">
        <button
          className={`filter-pill-button ${filters.status === 'all' && filters.due === 'all' ? 'active' : ''}`}
          type="button"
          onClick={() => setQuickStatusFilter('all')}
        >
          All
        </button>
        <button
          className={`filter-pill-button ${filters.status === 'pending' ? 'active' : ''}`}
          type="button"
          onClick={() => setQuickStatusFilter('pending')}
        >
          Pending
        </button>
        <button
          className={`filter-pill-button ${filters.status === 'completed' ? 'active' : ''}`}
          type="button"
          onClick={() => setQuickStatusFilter('completed')}
        >
          Completed
        </button>
        <button
          className={`filter-pill-button ${filters.due === 'overdue' ? 'active active-danger' : ''}`}
          type="button"
          onClick={() => setQuickStatusFilter('overdue')}
        >
          Overdue
        </button>
      </section>

      <section className="card filters-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Organize work</p>
            <h3>Filters and sorting</h3>
          </div>
          <button className="ghost-button" type="button" onClick={() => setFilters(defaultFilters)}>
            Reset
          </button>
        </div>

        <div className="filters-grid">
          <label className="field">
            <span>Search</span>
            <input
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search title, description, or tag"
            />
          </label>

          <label className="field">
            <span>Status</span>
            <select name="status" value={filters.status} onChange={handleFilterChange}>
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </label>

          <label className="field">
            <span>Priority</span>
            <select name="priority" value={filters.priority} onChange={handleFilterChange}>
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>

          <label className="field">
            <span>Category</span>
            <select name="category" value={filters.category} onChange={handleFilterChange}>
              {availableCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Due</span>
            <select name="due" value={filters.due} onChange={handleFilterChange}>
              <option value="all">All</option>
              <option value="upcoming">Upcoming</option>
              <option value="overdue">Overdue</option>
            </select>
          </label>

          <label className="field">
            <span>Sort by</span>
            <select name="sortBy" value={filters.sortBy} onChange={handleFilterChange}>
              <option value="dueDate">Due date</option>
              <option value="createdAt">Created time</option>
              <option value="priority">Priority</option>
              <option value="title">Title</option>
            </select>
          </label>

          <label className="field">
            <span>Order</span>
            <select name="sortOrder" value={filters.sortOrder} onChange={handleFilterChange}>
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </label>
        </div>
      </section>

      <div className="tasks-layout">
        <TaskForm
          values={formValues}
          onChange={handleChange}
          onSubmit={handleCreate}
          isSubmitting={isSubmitting}
          error={error}
          submitLabel="Create task"
        />

        <section className="task-list-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">All tasks</p>
              <h3>{tasks.length} tracked task{tasks.length === 1 ? '' : 's'}</h3>
            </div>
            <p className="muted small">Tap a quick filter above or refine the list below.</p>
          </div>
          <TaskList tasks={tasks} onToggle={handleToggle} isBusy={actionBusy} />
        </section>
      </div>
    </section>
  );
}

export default TasksPage;
