import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FolderKanban, Users, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const MyProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data } = await api.get('/projects/my');
        setProjects(data.data);
      } catch (err) {
        toast.error('Failed to load projects');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading) return <div>Loading projects...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Projects</h1>
        <p className="text-slate-500">Projects you are contributing to</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length > 0 ? projects.map(project => {
          const progress = project.total_tasks > 0 
            ? Math.round((project.done_tasks / project.total_tasks) * 100) 
            : 0;

          return (
            <div key={project.project_id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-primary-50 rounded-xl text-primary-600">
                  <FolderKanban size={24} />
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize
                  ${project.status === 'active' ? 'bg-green-100 text-green-700' : 
                    project.status === 'completed' ? 'bg-blue-100 text-blue-700' : 
                    'bg-slate-100 text-slate-700'}`}>
                  {project.status.replace('_', ' ')}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-slate-900 mb-1">{project.name}</h3>
              <p className="text-sm text-slate-500 line-clamp-2 flex-1 mb-4">{project.description || 'No description provided.'}</p>
              
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Users size={16} />
                    <span>Your Role: <strong className="capitalize">{project.project_role}</strong></span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-600 font-medium">Progress</span>
                    <span className="text-slate-900 font-bold">{progress}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary-500 rounded-full transition-all duration-500" 
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                
                <div className="flex justify-between items-center pt-4 border-t border-slate-100 text-sm">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <CheckCircle2 size={16} className="text-green-500" />
                    <span>{project.done_tasks}/{project.total_tasks} Tasks</span>
                  </div>
                  <span className="text-slate-400">
                    Manager: {project.manager_name}
                  </span>
                </div>
              </div>
            </div>
          );
        }) : (
          <div className="col-span-full py-12 text-center bg-white rounded-2xl border border-slate-100">
            <FolderKanban size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-900">No Projects</h3>
            <p className="text-slate-500">You haven't been assigned to any projects yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProjects;
