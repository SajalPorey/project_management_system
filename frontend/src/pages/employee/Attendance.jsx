import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { LogIn, LogOut, Clock, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const Attendance = () => {
  const [status, setStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [statusRes, historyRes] = await Promise.all([
        api.get('/attendance/today'),
        api.get('/attendance/my')
      ]);
      setStatus(statusRes.data.data);
      setHistory(historyRes.data.data.records);
      setSummary(historyRes.data.data.summary);
    } catch (err) {
      toast.error('Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAction = async (action) => {
    setActionLoading(true);
    try {
      await api.post(`/attendance/${action}`);
      toast.success(`Successfully checked ${action === 'checkin' ? 'in' : 'out'}`);
      await fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '--:--';
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) return <div>Loading attendance...</div>;

  const isCheckedIn = status?.check_in && !status?.check_out;
  const isCheckedOut = status?.check_out;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Attendance</h1>
        <p className="text-slate-500">Track your daily working hours</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Action Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 lg:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-slate-900 mb-6 flex items-center gap-2">
              <Clock className="text-primary-500" size={20} /> Today's Status
            </h3>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm font-medium text-slate-600">Check In</span>
                <span className="font-bold text-slate-900">{formatTime(status?.check_in)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm font-medium text-slate-600">Check Out</span>
                <span className="font-bold text-slate-900">{formatTime(status?.check_out)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm font-medium text-slate-600">Hours</span>
                <span className="font-bold text-primary-600">{status?.hours_worked || '--'} hrs</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleAction(isCheckedIn ? 'checkout' : 'checkin')}
            disabled={isCheckedOut || actionLoading}
            className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${
              isCheckedOut ? 'bg-slate-100 text-slate-400 cursor-not-allowed' :
              isCheckedIn ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20' : 
              'bg-primary-600 hover:bg-primary-700 text-white shadow-primary-600/20'
            }`}
          >
            {actionLoading ? 'Processing...' : isCheckedOut ? (
              <>Done for Today</>
            ) : isCheckedIn ? (
              <><LogOut size={20} /> Check Out</>
            ) : (
              <><LogIn size={20} /> Check In</>
            )}
          </button>
        </div>

        {/* History and Summary */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Calendar className="text-primary-500" size={20} /> Monthly Summary
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-green-600">{summary?.present_days || 0}</p>
                <p className="text-xs font-medium text-slate-500 mt-1 uppercase tracking-wider">Present</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-red-600">{summary?.absent_days || 0}</p>
                <p className="text-xs font-medium text-slate-500 mt-1 uppercase tracking-wider">Absent</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-amber-500">{summary?.half_days || 0}</p>
                <p className="text-xs font-medium text-slate-500 mt-1 uppercase tracking-wider">Half Days</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-blue-600">{summary?.avg_hours || 0}h</p>
                <p className="text-xs font-medium text-slate-500 mt-1 uppercase tracking-wider">Avg Hours</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-semibold text-slate-900">Recent Logs</h3>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">In</th>
                  <th className="px-6 py-3">Out</th>
                  <th className="px-6 py-3">Hours</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.length > 0 ? history.map(record => (
                  <tr key={record.attendance_id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3 text-slate-600">{formatTime(record.check_in)}</td>
                    <td className="px-6 py-3 text-slate-600">{formatTime(record.check_out)}</td>
                    <td className="px-6 py-3 font-medium text-slate-700">{record.hours_worked || '-'}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-bold capitalize
                        ${record.status === 'present' ? 'bg-green-100 text-green-700' :
                          record.status === 'absent' ? 'bg-red-100 text-red-700' :
                          'bg-amber-100 text-amber-700'}`}>
                        {record.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">No recent attendance records.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
