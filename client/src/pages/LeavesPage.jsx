import { useState, useEffect } from 'react';
import { leavesAPI } from '../services/api';
import { HiOutlinePlus, HiOutlineCalendar, HiOutlineX } from 'react-icons/hi';

const LeavesPage = () => {
  const [leaves, setLeaves] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ start_date: '', end_date: '', reason: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchLeaves(); }, [pagination.page]);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const res = await leavesAPI.getAll({ page: pagination.page, limit: 10 });
      setLeaves(res.data.data.leaves);
      setPagination(res.data.data.pagination);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault(); setError(''); setFormLoading(true);
    if (new Date(formData.start_date) > new Date(formData.end_date)) {
      setError('End date must be after start date.'); setFormLoading(false); return;
    }
    try {
      await leavesAPI.create(formData);
      setFormData({ start_date: '', end_date: '', reason: '' });
      setShowForm(false); fetchLeaves();
    } catch (err) { setError(err.response?.data?.message || 'Failed to submit leave.'); }
    finally { setFormLoading(false); }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'badge-approved';
      case 'rejected': return 'badge-rejected';
      default: return 'badge-pending';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-surface-800 dark:text-surface-100">Leave Manager</h1>
          <p className="text-surface-400 mt-1">Apply for leave and track your history</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 w-fit">
          <HiOutlinePlus className="w-5 h-5" /> Apply Leave
        </button>
      </div>

      {showForm && (
        <div className="glass-card p-6 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-surface-800 dark:text-surface-100">Apply for Leave</h3>
            <button onClick={() => setShowForm(false)} className="p-1 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-lg"><HiOutlineX className="w-5 h-5 text-surface-400" /></button>
          </div>
          {error && <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-500 text-sm mb-4">{error}</div>}
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">Start Date *</label>
              <input type="date" value={formData.start_date} onChange={e => setFormData({ ...formData, start_date: e.target.value })} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">End Date *</label>
              <input type="date" value={formData.end_date} onChange={e => setFormData({ ...formData, end_date: e.target.value })} className="input-field" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">Reason *</label>
              <textarea value={formData.reason} onChange={e => setFormData({ ...formData, reason: e.target.value })} className="input-field min-h-[80px] resize-none" placeholder="Reason for leave" required />
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={formLoading} className="btn-primary">{formLoading ? 'Submitting...' : 'Submit Application'}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-10 h-10 rounded-full border-4 border-primary-200 border-t-primary-500 animate-spin" /></div>
      ) : leaves.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <HiOutlineCalendar className="w-16 h-16 text-surface-300 mx-auto mb-4" />
          <p className="text-surface-400 text-lg font-medium">No leave applications yet</p>
        </div>
      ) : (
        <div className="table-container overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th className="text-left px-6 py-4">Reason</th>
                <th className="text-left px-6 py-4">Start Date</th>
                <th className="text-left px-6 py-4">End Date</th>
                <th className="text-left px-6 py-4">Days</th>
                <th className="text-left px-6 py-4">Status</th>
                <th className="text-left px-6 py-4">Applied</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map(leave => {
                const days = Math.ceil((new Date(leave.end_date) - new Date(leave.start_date)) / (1000 * 60 * 60 * 24)) + 1;
                return (
                  <tr key={leave.id} className="table-row">
                    <td className="px-6 py-4 font-medium text-surface-800 dark:text-surface-100 max-w-[200px] truncate">{leave.reason}</td>
                    <td className="px-6 py-4 text-sm text-surface-500">{new Date(leave.start_date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm text-surface-500">{new Date(leave.end_date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-surface-700 dark:text-surface-300">{days}</td>
                    <td className="px-6 py-4"><span className={getStatusColor(leave.status)}>{leave.status}</span></td>
                    <td className="px-6 py-4 text-sm text-surface-400">{new Date(leave.created_at).toLocaleDateString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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

export default LeavesPage;
