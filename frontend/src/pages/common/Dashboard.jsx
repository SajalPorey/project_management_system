import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { 
  CheckCircle2, Clock, AlertCircle, Briefcase, 
  Users, Calendar, FileText
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
    <div className={`p-4 rounded-xl ${colorClass}`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/reports/dashboard');
        setStats(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Welcome back, {user?.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {user?.role === 'employee' && (
          <>
            <StatCard 
              title="Total Tasks" 
              value={stats?.tasks?.total || 0} 
              icon={Briefcase} 
              colorClass="bg-blue-100 text-blue-600" 
            />
            <StatCard 
              title="Tasks Done" 
              value={stats?.tasks?.done || 0} 
              icon={CheckCircle2} 
              colorClass="bg-green-100 text-green-600" 
            />
            <StatCard 
              title="Overdue Tasks" 
              value={stats?.tasks?.overdue || 0} 
              icon={AlertCircle} 
              colorClass="bg-red-100 text-red-600" 
            />
            <StatCard 
              title="Today's Status" 
              value={stats?.attendance?.status ? stats.attendance.status.toUpperCase() : 'NOT LOGGED'} 
              icon={Clock} 
              colorClass="bg-purple-100 text-purple-600" 
            />
          </>
        )}

        {user?.role === 'manager' && (
          <>
            <StatCard 
              title="Active Projects" 
              value={stats?.projects?.active || 0} 
              icon={Briefcase} 
              colorClass="bg-blue-100 text-blue-600" 
            />
            <StatCard 
              title="Team Tasks" 
              value={stats?.tasks?.total || 0} 
              icon={CheckCircle2} 
              colorClass="bg-indigo-100 text-indigo-600" 
            />
            <StatCard 
              title="Overdue Tasks" 
              value={stats?.tasks?.overdue || 0} 
              icon={AlertCircle} 
              colorClass="bg-red-100 text-red-600" 
            />
            <StatCard 
              title="Pending Leaves" 
              value={stats?.leaves?.pending || 0} 
              icon={Calendar} 
              colorClass="bg-orange-100 text-orange-600" 
            />
          </>
        )}

        {user?.role === 'hr' && (
          <>
            <StatCard 
              title="Total Employees" 
              value={stats?.employees?.active || 0} 
              icon={Users} 
              colorClass="bg-blue-100 text-blue-600" 
            />
            <StatCard 
              title="Pending Payroll" 
              value={stats?.payroll?.pending || 0} 
              icon={FileText} 
              colorClass="bg-amber-100 text-amber-600" 
            />
            <StatCard 
              title="Pending Leaves" 
              value={stats?.leaves?.pending || 0} 
              icon={Calendar} 
              colorClass="bg-orange-100 text-orange-600" 
            />
            <StatCard 
              title="Active Projects" 
              value={stats?.projects?.active || 0} 
              icon={Briefcase} 
              colorClass="bg-indigo-100 text-indigo-600" 
            />
          </>
        )}
      </div>

      {/* User Details Profile Card */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center md:items-start gap-8">
        <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-primary-500 to-primary-700 flex items-center justify-center text-4xl font-bold text-white shadow-lg shrink-0 overflow-hidden">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
          ) : (
            user?.name?.charAt(0).toUpperCase()
          )}
        </div>
        
        <div className="flex-1 w-full text-center md:text-left">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">{user?.name}</h2>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <span className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-bold uppercase tracking-wider rounded-full">
                {user?.role}
              </span>
              {user?.designation && (
                <span className="px-3 py-1 bg-slate-100 text-slate-600 text-sm font-medium rounded-full">
                  {user.designation}
                </span>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Email Address</p>
              <p className="text-slate-900 font-medium truncate" title={user?.email}>{user?.email}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Join Date</p>
              <p className="text-slate-900 font-medium">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Department</p>
              <p className="text-slate-900 font-medium">{user?.department_name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Phone Number</p>
              <p className="text-slate-900 font-medium">{user?.phone || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
