import { useEffect, useState } from 'react';
import StatsCard from '../components/StatsCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchDashboardSummary, fetchRecommendation } from '../services/dashboardService.js';
import {
  formatDate,
  getGreetingMessage,
  getTaskProgress,
  priorityLabel,
} from '../utils/taskHelpers.js';

function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setError('');

    try {
      const [summaryResponse, recommendationResponse] = await Promise.all([
        fetchDashboardSummary(),
        fetchRecommendation(),
      ]);

      setSummary(summaryResponse);
      setRecommendation(recommendationResponse.recommendation);
      setMessage(recommendationResponse.message);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (isLoading) {
    return <div className="page-shell centered">Loading your productivity dashboard...</div>;
  }

  if (error) {
    return (
      <section className="page-shell">
        <div className="error-banner error-with-action">
          <span>{error}</span>
          <button className="ghost-button" type="button" onClick={loadDashboard}>
            Try again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="page-shell">
      <section className="card welcome-card">
        <div className="welcome-copy">
          <p className="eyebrow">Student Productivity Dashboard</p>
          <h2>{getGreetingMessage(user?.name)}</h2>
          <p className="muted">
            You&apos;re set up for a focused study session. Start with the most urgent task, then keep
            momentum with the planner below.
          </p>
        </div>
      </section>

      <div className="page-header dashboard-heading">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h2>Your task snapshot</h2>
          <p className="muted">A quick read on workload, deadlines, and what deserves attention first.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="card dashboard-hero">
          <div>
            <p className="eyebrow">Do this next</p>
            <h3>Recommended focus task</h3>
            <p className="muted">
              Chosen from incomplete tasks using nearest due date first, with priority as the tie-breaker.
            </p>
          </div>

          {recommendation ? (
            <div className="recommendation-content">
              <div className="task-card-meta">
                <span className="pill category-pill">{recommendation.category || 'general'}</span>
                <span className={`pill priority-${recommendation.priority}`}>
                  {priorityLabel[recommendation.priority]}
                </span>
                <span className={`pill status-${recommendation.status}`}>{recommendation.status}</span>
              </div>
              <h4>{recommendation.title}</h4>
              <p className="muted">{recommendation.description || 'No description provided.'}</p>
              <div className="hero-metrics">
                <div>
                  <span className="metric-label">Due</span>
                  <strong>{formatDate(recommendation.dueDate)}</strong>
                </div>
                <div>
                  <span className="metric-label">Progress</span>
                  <strong>{getTaskProgress(recommendation)}%</strong>
                </div>
                <div>
                  <span className="metric-label">Subtasks</span>
                  <strong>
                    {recommendation.completedSubtasks || 0}/{recommendation.totalSubtasks || 0}
                  </strong>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-state recommendation-empty">
              <h4>All caught up</h4>
              <p className="muted">{message || 'No pending tasks right now. Enjoy the momentum.'}</p>
            </div>
          )}
        </section>

        <div className="stats-grid">
          <StatsCard label="Total tasks" value={summary.totalTasks} tone="neutral" />
          <StatsCard label="Completed" value={summary.completedTasks} tone="success" />
          <StatsCard label="Overdue" value={summary.overdueTasks} tone="danger" />
          <StatsCard label="Upcoming" value={summary.upcomingTasks} tone="accent" />
        </div>
      </div>

      <div className="planner-grid">
        <section className="card recommendation-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Planner</p>
              <h3>Upcoming tasks</h3>
            </div>
          </div>

          {summary.upcomingPlanner?.length ? (
            <div className="planner-list">
              {summary.upcomingPlanner.map((task) => (
                <article className="planner-item" key={task._id}>
                  <div>
                    <p className="planner-title">{task.title}</p>
                    <p className="muted">
                      {task.category || 'general'} | {formatDate(task.dueDate)}
                    </p>
                  </div>
                  <span className={`pill priority-${task.priority}`}>{priorityLabel[task.priority]}</span>
                </article>
              ))}
            </div>
          ) : (
            <p className="muted">No upcoming work yet. Add a task with a future due date to start planning.</p>
          )}
        </section>

        <section className="card recommendation-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Attention needed</p>
              <h3>Overdue tasks</h3>
            </div>
          </div>

          {summary.overdueList?.length ? (
            <div className="planner-list">
              {summary.overdueList.map((task) => (
                <article className="planner-item" key={task._id}>
                  <div>
                    <p className="planner-title">{task.title}</p>
                    <p className="muted">
                      {task.category || 'general'} | Due {formatDate(task.dueDate)}
                    </p>
                  </div>
                  <span className={`pill priority-${task.priority}`}>{priorityLabel[task.priority]}</span>
                </article>
              ))}
            </div>
          ) : (
            <p className="muted">Nice work. Nothing is overdue right now.</p>
          )}
        </section>
      </div>
    </section>
  );
}

export default DashboardPage;
