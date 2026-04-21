/**
 * Dashboard Page
 * Overview with stat cards and upcoming items
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { tasksAPI, leavesAPI } from '../services/api';
import {
  HiOutlineClipboardList,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineCalendar,
  HiOutlineArrowRight,
} from 'react-icons/hi';
import { Link } from 'react-router-dom';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalTasks: 0,
    pendingTasks: 0,
    completedTasks: 0,
    upcomingLeaves: 0,
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch all tasks
      const [allTasks, pendingTasks, completedTasks, leaves] = await Promise.all([
        tasksAPI.getAll({ limit: 100 }),
        tasksAPI.getAll({ status: 'pending', limit: 100 }),
        tasksAPI.getAll({ status: 'completed', limit: 100 }),
        leavesAPI.getAll({ limit: 100 }),
      ]);

      const upcomingLeaves = leaves.data.data.leaves.filter(
        (l) => new Date(l.end_date) >= new Date()
      );

      setStats({
        totalTasks: allTasks.data.data.pagination.total,
        pendingTasks: pendingTasks.data.data.pagination.total,
        completedTasks: completedTasks.data.data.pagination.total,
        upcomingLeaves: upcomingLeaves.length,
      });

      setRecentTasks(allTasks.data.data.tasks.slice(0, 5));
      setRecentLeaves(leaves.data.data.leaves.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats.totalTasks,
      icon: HiOutlineClipboardList,
      gradient: 'from-blue-500 to-blue-600',
      shadow: 'shadow-blue-500/20',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
    },
    {
      label: 'Pending Tasks',
      value: stats.pendingTasks,
      icon: HiOutlineClock,
      gradient: 'from-amber-500 to-orange-500',
      shadow: 'shadow-amber-500/20',
      bg: 'bg-amber-50 dark:bg-amber-900/20',
    },
    {
      label: 'Completed Tasks',
      value: stats.completedTasks,
      icon: HiOutlineCheckCircle,
      gradient: 'from-emerald-500 to-teal-500',
      shadow: 'shadow-emerald-500/20',
      bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    },
    {
      label: 'Upcoming Leaves',
      value: stats.upcomingLeaves,
      icon: HiOutlineCalendar,
      gradient: 'from-purple-500 to-violet-500',
      shadow: 'shadow-purple-500/20',
      bg: 'bg-purple-50 dark:bg-purple-900/20',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 rounded-full border-4 border-primary-200 border-t-primary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-surface-800 dark:text-surface-100">
          Welcome back, <span className="bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">{user?.name}</span>
        </h1>
        <p className="text-surface-400 mt-1">Here&apos;s what&apos;s happening with your tasks and leaves.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((card, index) => (
          <div key={card.label} className={`stat-card animate-slide-up stagger-${index + 1}`}>
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.gradient} ${card.shadow} shadow-lg flex items-center justify-center flex-shrink-0`}>
              <card.icon className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-sm text-surface-400 font-medium">{card.label}</p>
              <p className="text-3xl font-bold text-surface-800 dark:text-surface-100 mt-1">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-surface-800 dark:text-surface-100">Recent Tasks</h2>
            <Link to="/tasks" className="text-primary-500 hover:text-primary-600 text-sm font-medium flex items-center gap-1 transition-colors">
              View All <HiOutlineArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {recentTasks.length === 0 ? (
            <p className="text-surface-400 text-sm text-center py-8">No tasks yet. Create your first task!</p>
          ) : (
            <div className="space-y-3">
              {recentTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-surface-800 dark:text-surface-100 truncate">{task.title}</p>
                    {task.deadline && (
                      <p className="text-xs text-surface-400 mt-0.5">
                        Due: {new Date(task.deadline).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <span className={task.status === 'completed' ? 'badge-completed' : 'badge-pending'}>
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Leaves */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-surface-800 dark:text-surface-100">Recent Leaves</h2>
            <Link to="/leaves" className="text-primary-500 hover:text-primary-600 text-sm font-medium flex items-center gap-1 transition-colors">
              View All <HiOutlineArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {recentLeaves.length === 0 ? (
            <p className="text-surface-400 text-sm text-center py-8">No leave applications yet.</p>
          ) : (
            <div className="space-y-3">
              {recentLeaves.map((leave) => (
                <div key={leave.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-surface-800 dark:text-surface-100 truncate">{leave.reason}</p>
                    <p className="text-xs text-surface-400 mt-0.5">
                      {new Date(leave.start_date).toLocaleDateString()} — {new Date(leave.end_date).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`badge-${leave.status}`}>
                    {leave.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
