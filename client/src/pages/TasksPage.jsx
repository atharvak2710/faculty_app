import { useState, useEffect } from 'react';
import { tasksAPI } from '../services/api';
import { HiOutlinePlus, HiOutlineSearch, HiOutlineTrash, HiOutlineCheckCircle, HiOutlineClock, HiOutlineX } from 'react-icons/hi';

const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ title: '', description: '', deadline: '' });
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => { fetchTasks(); }, [filter, pagination.page]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = { page: pagination.page, limit: 10 };
      if (filter !== 'all') params.status = filter;
      if (search) params.search = search;
      const res = await tasksAPI.getAll(params);
      setTasks(res.data.data.tasks);
      setPagination(res.data.data.pagination);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSearch = (e) => { e.preventDefault(); setPagination(p => ({ ...p, page: 1 })); fetchTasks(); };
  const handleCreate = async (e) => {
    e.preventDefault(); setFormLoading(true);
    try { await tasksAPI.create(formData); setFormData({ title: '', description: '', deadline: '' }); setShowForm(false); fetchTasks(); }
    catch (err) { console.error(err); } finally { setFormLoading(false); }
  };
  const handleToggle = async (task) => {
    try { await tasksAPI.update(task.id, { status: task.status === 'completed' ? 'pending' : 'completed' }); fetchTasks(); }
    catch (err) { console.error(err); }
  };
  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try { await tasksAPI.delete(id); fetchTasks(); } catch (err) { console.error(err); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-surface-800 dark:text-surface-100">Task Manager</h1>
          <p className="text-surface-400 mt-1">Organize and track your faculty tasks</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 w-fit">
          <HiOutlinePlus className="w-5 h-5" /> New Task
        </button>
      </div>

      {showForm && (
        <div className="glass-card p-6 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-surface-800 dark:text-surface-100">Create New Task</h3>
            <button onClick={() => setShowForm(false)} className="p-1 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-lg"><HiOutlineX className="w-5 h-5 text-surface-400" /></button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">Title *</label>
              <input type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="input-field" placeholder="Task title" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">Description</label>
              <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="input-field min-h-[80px] resize-none" placeholder="Description" />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">Deadline</label>
              <input type="date" value={formData.deadline} onChange={e => setFormData({ ...formData, deadline: e.target.value })} className="input-field" />
            </div>
            <div className="flex items-end">
              <button type="submit" disabled={formLoading} className="btn-primary">{formLoading ? 'Creating...' : 'Create Task'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex gap-2">
          {['all', 'pending', 'completed'].map(f => (
            <button key={f} onClick={() => { setFilter(f); setPagination(p => ({ ...p, page: 1 })); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'bg-surface-100 dark:bg-surface-700 text-surface-600 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-600'}`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <form onSubmit={handleSearch} className="relative w-full sm:w-72">
          <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400 w-4 h-4" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} onKeyUp={e => e.key === 'Enter' && fetchTasks()} className="input-field pl-11 py-2.5 text-sm" placeholder="Search tasks..." />
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-10 h-10 rounded-full border-4 border-primary-200 border-t-primary-500 animate-spin" /></div>
      ) : tasks.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <HiOutlineClock className="w-16 h-16 text-surface-300 mx-auto mb-4" />
          <p className="text-surface-400 text-lg font-medium">No tasks found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map(task => (
            <div key={task.id} className={`glass-card p-5 flex items-start sm:items-center justify-between gap-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${task.status === 'completed' ? 'opacity-75' : ''}`}>
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <button onClick={() => handleToggle(task)} className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${task.status === 'completed' ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-surface-300 dark:border-surface-500 hover:border-primary-500'}`}>
                  {task.status === 'completed' && <HiOutlineCheckCircle className="w-4 h-4" />}
                </button>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold text-surface-800 dark:text-surface-100 ${task.status === 'completed' ? 'line-through text-surface-400' : ''}`}>{task.title}</h3>
                  {task.description && <p className="text-sm text-surface-400 mt-1 line-clamp-2">{task.description}</p>}
                  <div className="flex items-center gap-3 mt-2">
                    {task.deadline && <span className="flex items-center gap-1 text-xs text-surface-400"><HiOutlineClock className="w-3.5 h-3.5" />{new Date(task.deadline).toLocaleDateString()}</span>}
                    <span className={task.status === 'completed' ? 'badge-completed' : 'badge-pending'}>{task.status}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => handleDelete(task.id)} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-surface-400 hover:text-red-500 transition-all"><HiOutlineTrash className="w-5 h-5" /></button>
            </div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
            <button key={page} onClick={() => setPagination(p => ({ ...p, page }))}
              className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${pagination.page === page ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'bg-surface-100 dark:bg-surface-700 text-surface-600 dark:text-surface-300 hover:bg-surface-200'}`}>{page}</button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TasksPage;
