import { Link } from 'react-router-dom';
import {
  formatDate,
  getTaskProgress,
  isTaskOverdue,
  priorityLabel,
} from '../utils/taskHelpers.js';

function TaskList({ tasks, onToggle, isBusy }) {
  if (!tasks.length) {
    return (
      <div className="empty-state card">
        <h3>No matching tasks</h3>
        <p className="muted">
          Try changing your filters, or create a new task with a category, tags, and subtasks.
        </p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => {
        const overdue = isTaskOverdue(task);

        return (
          <article className={`task-card card ${overdue ? 'task-card-overdue' : ''}`} key={task._id}>
            <div className="task-card-top">
              <div>
                <div className="task-card-meta">
                  <span className="pill category-pill">{task.category || 'general'}</span>
                  <span className={`pill priority-${task.priority}`}>{priorityLabel[task.priority]}</span>
                  <span className={`pill status-${task.status}`}>{task.status}</span>
                  {overdue ? <span className="pill overdue-pill">Overdue</span> : null}
                </div>
                <h3>{task.title}</h3>
                <p className="muted">{task.description || 'No description provided.'}</p>
                {task.tags?.length ? (
                  <div className="tag-row">
                    {task.tags.map((tag) => (
                      <span className="tag-chip" key={tag}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
              <button className="ghost-button" onClick={() => onToggle(task._id)} disabled={isBusy}>
                {task.status === 'completed' ? 'Mark incomplete' : 'Mark complete'}
              </button>
            </div>

            <div className="task-card-bottom">
              <div className="task-progress">
                <p className={overdue ? 'due-text-overdue' : ''}>
                  {overdue ? 'Was due' : 'Due'} {formatDate(task.dueDate)}
                </p>
                <p className="muted">
                  Progress {getTaskProgress(task)}%
                  {task.subtasks?.length
                    ? ` | ${task.subtasks.filter((item) => item.completed).length}/${task.subtasks.length} subtasks`
                    : ''}
                </p>
              </div>
              <div className="task-card-actions">
                <Link className="text-link" to={`/tasks/${task._id}`}>
                  Edit
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default TaskList;
