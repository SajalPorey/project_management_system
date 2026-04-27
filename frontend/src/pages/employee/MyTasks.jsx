import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { getSocket } from '../../socket/socket';
import { Clock, CheckCircle2, AlertCircle, CircleDashed } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_ICONS = {
  todo: <CircleDashed size={16} className="text-slate-400" />,
  in_progress: <Clock size={16} className="text-blue-500" />,
  review: <AlertCircle size={16} className="text-amber-500" />,
  done: <CheckCircle2 size={16} className="text-green-500" />
};

const STATUS_COLORS = {
  todo: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-blue-100 text-blue-700',
  review: 'bg-amber-100 text-amber-700',
  done: 'bg-green-100 text-green-700'
};

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchTasks = async () => {
    try {
      const { data } = await api.get('/tasks/my');
      setTasks(data.data.tasks);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    const socket = getSocket();
    if (socket) {
      socket.on('task_update', () => fetchTasks());
    }
  }, []);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      setTasks(tasks.map(t => t.task_id === taskId ? { ...t, status: newStatus } : t));
      toast.success('Task status updated');
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const filteredTasks = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  if (loading) return <div>Loading tasks...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
          <p className="text-slate-500">Manage and track your assigned work</p>
        </div>
        <select 
          className="bg-white border border-slate-200 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-primary-500"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Tasks</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="review">In Review</option>
          <option value="done">Done</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-sm font-medium text-slate-500">
              <th className="px-6 py-4">Task Name</th>
              <th className="px-6 py-4">Project</th>
              <th className="px-6 py-4">Priority</th>
              <th className="px-6 py-4">Due Date</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredTasks.length > 0 ? filteredTasks.map(task => (
              <tr key={task.task_id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <p className="font-medium text-slate-900">{task.title}</p>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">{task.project_name}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize
                    ${task.priority === 'critical' ? 'bg-red-100 text-red-700' : 
                      task.priority === 'high' ? 'bg-orange-100 text-orange-700' : 
                      'bg-slate-100 text-slate-700'}`}>
                    {task.priority}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  {task.due_date ? new Date(task.due_date).toLocaleDateString() : '-'}
                </td>
                <td className="px-6 py-4">
                  <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[task.status]}`}>
                    {STATUS_ICONS[task.status]}
                    {task.status.replace('_', ' ')}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <select 
                    className="text-sm bg-white border border-slate-200 rounded-lg px-2 py-1 outline-none"
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.task_id, e.target.value)}
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="done">Done</option>
                  </select>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                  No tasks found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyTasks;
