import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const LeaveApprovals = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaves = async () => {
    try {
      const { data } = await api.get('/leave/pending');
      setLeaves(data.data.leaves);
    } catch (err) {
      toast.error('Failed to load pending leaves');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleReview = async (id, action) => {
    try {
      await api.put(`/leave/${id}/review`, { action });
      toast.success(`Leave request ${action}`);
      setLeaves(leaves.filter(l => l.leave_id !== id));
    } catch (err) {
      toast.error('Review failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Leave Approvals</h1>
        <p className="text-slate-500">Review pending leave requests</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-sm font-semibold text-slate-600">
              <th className="px-6 py-4">Employee</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4">Leave Type</th>
              <th className="px-6 py-4">Dates</th>
              <th className="px-6 py-4">Reason</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leaves.length > 0 ? leaves.map(leave => (
              <tr key={leave.leave_id} className="hover:bg-slate-50">
                <td className="px-6 py-4">
                  <p className="font-bold text-slate-900">{leave.employee_name}</p>
                  <p className="text-xs text-slate-500">{leave.email}</p>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">{leave.department || '-'}</td>
                <td className="px-6 py-4 font-medium capitalize text-slate-700">{leave.leave_type}</td>
                <td className="px-6 py-4 text-sm font-medium text-slate-700">
                  {new Date(leave.start_date).toLocaleDateString()} to {new Date(leave.end_date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">{leave.reason}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => handleReview(leave.leave_id, 'approved')}
                      className="p-2 text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                      title="Approve"
                    >
                      <CheckCircle2 size={20} />
                    </button>
                    <button 
                      onClick={() => handleReview(leave.leave_id, 'rejected')}
                      className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                      title="Reject"
                    >
                      <XCircle size={20} />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                  <CheckCircle2 size={40} className="mx-auto text-slate-300 mb-3" />
                  No pending leave requests.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeaveApprovals;
