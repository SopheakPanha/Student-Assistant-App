const priorities = ['low', 'medium', 'high'];
const statuses = ['pending', 'completed'];

function TaskForm({
  values,
  onChange,
  onSubmit,
  isSubmitting,
  error,
  submitLabel,
  onDelete,
  isEditing = false,
}) {
  const handleSubtaskChange = (index, field, nextValue) => {
    const subtasks = values.subtasks.map((subtask, subtaskIndex) =>
      subtaskIndex === index ? { ...subtask, [field]: nextValue } : subtask,
    );

    onChange({ target: { name: 'subtasks', value: subtasks } });
  };

  const addSubtask = () => {
    onChange({
      target: {
        name: 'subtasks',
        value: [...values.subtasks, { title: '', completed: false }],
      },
    });
  };

  const removeSubtask = (index) => {
    onChange({
      target: {
        name: 'subtasks',
        value: values.subtasks.filter((_, subtaskIndex) => subtaskIndex !== index),
      },
    });
  };

  return (
    <form className="task-form card" onSubmit={onSubmit}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Task details</p>
          <h2>{isEditing ? 'Edit task' : 'Create a new task'}</h2>
        </div>
      </div>

      <div className="field-grid">
        <label className="field field-span-2">
          <span>Title</span>
          <input name="title" value={values.title} onChange={onChange} maxLength="120" required />
        </label>

        <label className="field field-span-2">
          <span>Description</span>
          <textarea
            name="description"
            value={values.description}
            onChange={onChange}
            rows="4"
            maxLength="500"
          />
        </label>

        <label className="field">
          <span>Category</span>
          <input
            name="category"
            value={values.category}
            onChange={onChange}
            placeholder="coursework"
            maxLength="40"
          />
        </label>

        <label className="field">
          <span>Tags</span>
          <input
            name="tagsText"
            value={values.tagsText}
            onChange={onChange}
            placeholder="math, exam, urgent"
          />
        </label>

        <label className="field">
          <span>Due date</span>
          <input type="date" name="dueDate" value={values.dueDate} onChange={onChange} required />
        </label>

        <label className="field">
          <span>Priority</span>
          <select name="priority" value={values.priority} onChange={onChange}>
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Status</span>
          <select name="status" value={values.status} onChange={onChange}>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="subtasks-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Subtasks</p>
            <h3>Break it down</h3>
          </div>
          <button className="secondary-button" type="button" onClick={addSubtask}>
            Add subtask
          </button>
        </div>

        {values.subtasks.length ? (
          <div className="subtask-list">
            {values.subtasks.map((subtask, index) => (
              <div className="subtask-row" key={`${subtask.title}-${index}`}>
                <label className="subtask-toggle">
                  <input
                    type="checkbox"
                    checked={subtask.completed}
                    onChange={(event) => handleSubtaskChange(index, 'completed', event.target.checked)}
                  />
                  <span>Done</span>
                </label>
                <input
                  className="subtask-input"
                  value={subtask.title}
                  onChange={(event) => handleSubtaskChange(index, 'title', event.target.value)}
                  placeholder="Draft outline"
                />
                <button className="ghost-button" type="button" onClick={() => removeSubtask(index)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">No subtasks yet. Add smaller steps for a clearer plan.</p>
        )}
      </div>

      {error ? <p className="error-banner">{error}</p> : null}

      <div className="form-actions">
        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>

        {isEditing && onDelete ? (
          <button className="danger-button" type="button" onClick={onDelete}>
            Delete task
          </button>
        ) : null}
      </div>
    </form>
  );
}

export default TaskForm;
