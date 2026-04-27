import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import { getSocket } from '../../socket/socket';
import { Calendar, Users, Briefcase, Plus, CheckCircle2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const emptyTaskForm = { title: '', description: '', priority: 'medium', due_date: '', assigned_to: '' };
  const [taskForm, setTaskForm] = useState(emptyTaskForm);
  const [memberForm, setMemberForm] = useState({ user_id: '', role: 'member' });

  const fetchData = async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/tasks?project_id=${id}&limit=100`)
      ]);
      setProject(projRes.data.data);
      setTasks(tasksRes.data.data.tasks);
    } catch (err) {
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users?limit=100');
      setAvailableUsers(res.data.data.employees || []);
    } catch (err) {
      // silently fail
    }
  };

  useEffect(() => {
    fetchData();
    fetchUsers();
    const socket = getSocket();
    if (socket) {
      socket.on('task_update', () => fetchData());
    }
  }, [id]);

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) { toast.error('Title is required'); return; }
    
    setSaving(true);
    try {
      await api.post('/tasks', {
        ...taskForm,
        project_id: id,
        assigned_to: taskForm.assigned_to || null
      });
      toast.success('Task created successfully');
      setShowTaskModal(false);
      setTaskForm(emptyTaskForm);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  const handleMemberSubmit = async (e) => {
    e.preventDefault();
    if (!memberForm.user_id) { toast.error('Please select a user'); return; }

    setSaving(true);
    try {
      await api.post(`/projects/${id}/members`, memberForm);
      toast.success('Member added successfully');
      setShowMemberModal(false);
      setMemberForm({ user_id: '', role: 'member' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading project details...</div>;
  if (!project) return <div>Project not found</div>;

  const progress = project.total_tasks > 0 ? Math.round((project.done_tasks / project.total_tasks) * 100) : 0;
  
  // Exclude users already in the project
  const currentMemberIds = project.members?.map(m => m.user_id) || [];
  const addableUsers = availableUsers.filter(u => !currentMemberIds.includes(u.user_id) && u.is_active);

  const isManager = user?.role === 'manager';

  return (
    <div className="space-y-6">
      <div className="flex items-center text-sm font-medium text-slate-500 mb-4">
        <Link to="/projects" className="hover:text-primary-600">Projects</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900">{project.name}</span>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 flex flex-col md:flex-row gap-8">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
              project.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
            }`}>{project.status}</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
              project.priority === 'critical' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
            }`}>{project.priority}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-3">{project.name}</h1>
          <p className="text-slate-600 mb-6 max-w-2xl">{project.description}</p>
          
          <div className="flex flex-wrap gap-6 text-sm text-slate-600">
            <div className="flex items-center gap-2"><Briefcase className="text-primary-500" size={18}/> Manager: <strong className="text-slate-900">{project.manager_name}</strong></div>
            <div className="flex items-center gap-2"><Calendar className="text-primary-500" size={18}/> Due: <strong className="text-slate-900">{new Date(project.end_date).toLocaleDateString()}</strong></div>
            <div className="flex items-center gap-2"><Users className="text-primary-500" size={18}/> Team Size: <strong className="text-slate-900">{project.members?.length || 0}</strong></div>
          </div>
        </div>

        <div className="w-full md:w-64 bg-slate-50 rounded-2xl p-6 flex flex-col justify-center">
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm font-semibold text-slate-700">Completion</span>
            <span className="text-2xl font-bold text-primary-600">{progress}%</span>
          </div>
          <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden mb-4">
            <div className="h-full bg-primary-600 rounded-full" style={{ width: `${progress}%` }}/>
          </div>
          <div className="flex justify-between text-xs text-slate-500 font-medium">
            <span>{project.done_tasks} Done</span>
            <span>{project.total_tasks} Total</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><CheckCircle2 className="text-primary-500"/> Tasks</h2>
            {isManager && (
              <button 
                onClick={() => setShowTaskModal(true)}
                className="text-sm bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-1"
              >
                <Plus size={16}/> Add Task
              </button>
            )}
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Task</th>
                  <th className="px-6 py-4">Assignee</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tasks.map(t => (
                  <tr key={t.task_id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900">{t.title}</p>
                      <p className="text-xs text-slate-500">{new Date(t.due_date).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-700">{t.assignee_name || 'Unassigned'}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold capitalize bg-slate-100 text-slate-700">
                        {t.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
                {tasks.length === 0 && <tr><td colSpan="3" className="p-6 text-center text-slate-500">No tasks found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Users className="text-primary-500"/> Team Members</h2>
            {isManager && (
              <button 
                onClick={() => setShowMemberModal(true)}
                className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
              >
                <Plus size={18}/>
              </button>
            )}
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2">
            {project.members?.map(m => (
              <div key={m.user_id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors">
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm">
                  {m.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-slate-900 text-sm">{m.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{m.project_role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Add New Task</h2>
              <button onClick={() => setShowTaskModal(false)} className="text-slate-400 hover:text-slate-700 transition-colors p-1 rounded-lg hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleTaskSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Task Title *</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={e => setTaskForm({...taskForm, title: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  value={taskForm.description}
                  onChange={e => setTaskForm({...taskForm, description: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  rows="3"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                  <select
                    value={taskForm.priority}
                    onChange={e => setTaskForm({...taskForm, priority: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={taskForm.due_date}
                    onChange={e => setTaskForm({...taskForm, due_date: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Assign To</label>
                <select
                  value={taskForm.assigned_to}
                  onChange={e => setTaskForm({...taskForm, assigned_to: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-white"
                >
                  <option value="">Unassigned</option>
                  {project.members?.map(m => (
                    <option key={m.user_id} value={m.user_id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowTaskModal(false)} className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:opacity-50">
                  {saving ? 'Creating...' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Add Member</h2>
              <button onClick={() => setShowMemberModal(false)} className="text-slate-400 hover:text-slate-700 transition-colors p-1 rounded-lg hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleMemberSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select User</label>
                <select
                  value={memberForm.user_id}
                  onChange={e => setMemberForm({...memberForm, user_id: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-white"
                  required
                >
                  <option value="">Choose an employee</option>
                  {addableUsers.map(u => (
                    <option key={u.user_id} value={u.user_id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Project Role</label>
                <select
                  value={memberForm.role}
                  onChange={e => setMemberForm({...memberForm, role: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-white"
                >
                  <option value="member">Member</option>
                  <option value="developer">Developer</option>
                  <option value="designer">Designer</option>
                  <option value="qa">QA</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowMemberModal(false)} className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:opacity-50">
                  {saving ? 'Adding...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
