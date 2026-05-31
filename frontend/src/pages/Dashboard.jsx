import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Check, LayoutList, Clock, CheckCheck, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { tasksAPI } from '../api';
import Layout from '../components/Layout';
import TaskModal from '../components/TaskModal';
import toast from 'react-hot-toast';

const priorityOrder = { high: 0, medium: 1, low: 2 };

function ConfirmDialog({ open, onConfirm, onCancel, message }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal" style={{ maxWidth: 380 }}>
        <h3 className="modal-title" style={{ marginBottom: 12 }}>Confirm Delete</h3>
        <p style={{ color: 'var(--text2)', fontSize: '0.9rem', marginBottom: 24 }}>{message}</p>
        <div className="modal-actions">
          <button onClick={onCancel} className="btn btn-ghost">Cancel</button>
          <button onClick={onConfirm} className="btn btn-danger">Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const [filters, setFilters] = useState({ search: '', status: '', priority: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 8 };
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      const res = await tasksAPI.getAll(params);
      setTasks(res.data.tasks);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await tasksAPI.getStats();
      setStats(res.data);
    } catch {}
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);
  useEffect(() => { fetchStats(); }, []);

  const handleCreate = async (data) => {
    try {
      await tasksAPI.create(data);
      toast.success('Task created!');
      fetchTasks(); fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
      throw err;
    }
  };

  const handleUpdate = async (data) => {
    try {
      await tasksAPI.update(editTask._id, data);
      toast.success('Task updated!');
      fetchTasks(); fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update task');
      throw err;
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await tasksAPI.toggle(id);
      setTasks(prev => prev.map(t => t._id === id ? res.data.task : t));
      fetchStats();
    } catch {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async () => {
    try {
      await tasksAPI.delete(deleteId);
      toast.success('Task deleted');
      setDeleteId(null);
      fetchTasks(); fetchStats();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));

  const formatDate = (d) => {
    if (!d) return null;
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Layout
      title="Dashboard"
      actions={
        <button className="btn btn-primary btn-sm" onClick={() => { setEditTask(null); setModalOpen(true); }}>
          <Plus size={15} /> New Task
        </button>
      }
    >
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(124,106,247,0.15)' }}>
            <LayoutList size={20} color="var(--accent)" />
          </div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--yellow-bg)' }}>
            <Clock size={20} color="var(--yellow)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--yellow)' }}>{stats.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--green-bg)' }}>
            <CheckCheck size={20} color="var(--green)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--green)' }}>{stats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={15} className="search-icon" />
          <input className="form-input" placeholder="Search tasks..."
            value={filters.search}
            onChange={e => setFilter('search', e.target.value)} />
        </div>
        <select className="filter-select" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
        <select className="filter-select" value={filters.priority} onChange={e => setFilter('priority', e.target.value)}>
          <option value="">All Priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        {(filters.search || filters.status || filters.priority) && (
          <button className="btn btn-ghost btn-sm"
            onClick={() => setFilters({ search: '', status: '', priority: '', page: 1 })}>
            Clear
          </button>
        )}
      </div>

      {/* Task List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
          <div className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <div className="empty-title">{filters.search || filters.status || filters.priority ? 'No tasks match your filters' : 'No tasks yet'}</div>
          <div className="empty-text">
            {filters.search || filters.status || filters.priority
              ? 'Try adjusting your search or filters'
              : 'Create your first task to get started'}
          </div>
        </div>
      ) : (
        <div className="tasks-list">
          {tasks.map(task => (
            <div key={task._id} className={`task-card ${task.status === 'completed' ? 'completed' : ''}`}>
              <button className={`task-check ${task.status === 'completed' ? 'checked' : ''}`}
                onClick={() => handleToggle(task._id)}>
                {task.status === 'completed' && <Check size={13} color="white" strokeWidth={3} />}
              </button>
              <div className="task-body">
                <div className={`task-title ${task.status === 'completed' ? 'completed' : ''}`}>{task.title}</div>
                {task.description && <div className="task-desc">{task.description}</div>}
                <div className="task-meta">
                  <span className={`badge badge-${task.status}`}>{task.status}</span>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  {task.dueDate && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: 'var(--text3)' }}>
                      <Calendar size={12} /> {formatDate(task.dueDate)}
                    </span>
                  )}
                </div>
              </div>
              <div className="task-actions">
                <button className="btn btn-ghost btn-icon btn-sm"
                  onClick={() => { setEditTask(task); setModalOpen(true); }}
                  title="Edit">
                  <Pencil size={14} />
                </button>
                <button className="btn btn-danger btn-icon btn-sm"
                  onClick={() => setDeleteId(task._id)}
                  title="Delete">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn"
            disabled={filters.page <= 1}
            onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}>
            <ChevronLeft size={16} />
          </button>
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn ${p === filters.page ? 'active' : ''}`}
              onClick={() => setFilters(f => ({ ...f, page: p }))}>
              {p}
            </button>
          ))}
          <button className="page-btn"
            disabled={filters.page >= pagination.totalPages}
            onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}>
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Modals */}
      <TaskModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTask(null); }}
        onSubmit={editTask ? handleUpdate : handleCreate}
        task={editTask}
      />
      <ConfirmDialog
        open={!!deleteId}
        message="Are you sure you want to delete this task? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </Layout>
  );
}
