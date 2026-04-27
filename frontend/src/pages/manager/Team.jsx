import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const Team = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const { data } = await api.get('/users');
        setEmployees(data.data.employees);
      } catch (err) {
        toast.error('Failed to load team');
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, []);

  if (loading) return <div>Loading team...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Organization Team</h1>
        <p className="text-slate-500">Directory of all employees</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {employees.map(emp => (
          <div key={emp.user_id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex items-start gap-4 hover:shadow-md transition-shadow">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 text-white flex items-center justify-center font-bold text-2xl shadow-inner shrink-0">
              {emp.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 leading-tight">{emp.name}</h3>
              <p className="text-primary-600 text-sm font-medium mb-1">{emp.department_name || 'No Dept'}</p>
              <div className="text-sm text-slate-500 space-y-0.5">
                <p>{emp.email}</p>
                <p className="capitalize text-xs font-semibold text-slate-400 mt-2">{emp.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Team;
