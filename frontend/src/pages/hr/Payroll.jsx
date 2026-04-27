import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { IndianRupee, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Payroll = () => {
  const [payroll, setPayroll] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPayroll = async () => {
    try {
      const { data } = await api.get('/payroll');
      setPayroll(data.data.payroll);
    } catch (err) {
      toast.error('Failed to load payroll');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, []);

  const handleProcess = async (id) => {
    try {
      await api.put(`/payroll/${id}`, { status: 'paid' });
      toast.success('Salary processed and credited');
      fetchPayroll();
    } catch (err) {
      toast.error('Failed to process payroll');
    }
  };

  if (loading) return <div>Loading payroll...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Payroll Processing</h1>
        <p className="text-slate-500">Manage employee salaries and payments</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-sm font-semibold text-slate-600">
              <th className="px-6 py-4">Employee</th>
              <th className="px-6 py-4">Period</th>
              <th className="px-6 py-4">Basic Pay</th>
              <th className="px-6 py-4">Net Salary</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payroll.map(p => (
              <tr key={p.payroll_id} className="hover:bg-slate-50">
                <td className="px-6 py-4">
                  <p className="font-bold text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.department}</p>
                </td>
                <td className="px-6 py-4 text-sm font-medium text-slate-700">
                  {p.month}/{p.year}
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">₹{parseFloat(p.basic_salary).toLocaleString()}</td>
                <td className="px-6 py-4 font-bold text-slate-900">₹{parseFloat(p.net_salary).toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize
                    ${p.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  {p.status === 'pending' ? (
                    <button 
                      onClick={() => handleProcess(p.payroll_id)}
                      className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-medium transition-colors shadow-sm"
                    >
                      Process Pay
                    </button>
                  ) : (
                    <span className="flex items-center justify-end gap-1 text-green-600 text-sm font-medium">
                      <CheckCircle2 size={16} /> Paid
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Payroll;
