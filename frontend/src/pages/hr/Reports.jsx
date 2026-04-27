import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const Reports = () => {
  const [data, setData] = useState({ att: [], eff: [], trends: [], workload: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [att, eff, trends, workload] = await Promise.all([
          api.get('/reports/attendance-monthly'),
          api.get('/reports/project-efficiency'),
          api.get('/reports/task-trends'),
          api.get('/reports/employee-workload')
        ]);
        setData({
          att: att.data.data,
          eff: eff.data.data,
          trends: trends.data.data,
          workload: workload.data.data
        });
      } catch (err) {
        toast.error('Failed to load reports');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const exportPDF = () => {
    try {
      const doc = new jsPDF();

      // Title
      doc.setFontSize(20);
      doc.setTextColor(30, 41, 59);
      doc.text('Enterprise PMS - Analytics Report', 14, 22);
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

      // Project Efficiency Table
      doc.setFontSize(14);
      doc.setTextColor(30, 41, 59);
      doc.text('Project Efficiency', 14, 42);
      autoTable(doc, {
        startY: 47,
        head: [['Project Name', 'Manager', 'Status', 'Completion %', 'Done/Total']],
        body: data.eff.map(p => [
          p.name,
          p.manager_name || '-',
          p.status,
          `${p.completion_pct || 0}%`,
          `${p.done_tasks || 0}/${p.total_tasks || 0}`
        ]),
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [59, 130, 246], textColor: 255 },
        alternateRowStyles: { fillColor: [241, 245, 249] },
      });

      // Employee Workload Table
      const finalY1 = doc.lastAutoTable?.finalY || 100;
      doc.setFontSize(14);
      doc.setTextColor(30, 41, 59);
      doc.text('Employee Workload', 14, finalY1 + 15);
      autoTable(doc, {
        startY: finalY1 + 20,
        head: [['Employee', 'Department', 'Projects', 'Total Tasks', 'Overdue']],
        body: data.workload.map(e => [
          e.name,
          e.department || '-',
          e.total_projects || 0,
          e.total_tasks || 0,
          e.overdue_tasks || 0
        ]),
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [16, 185, 129], textColor: 255 },
        alternateRowStyles: { fillColor: [241, 245, 249] },
      });

      // Attendance Summary (if available)
      if (data.att && data.att.length > 0) {
        const finalY2 = doc.lastAutoTable?.finalY || 200;
        if (finalY2 > 240) doc.addPage();
        const startY = finalY2 > 240 ? 20 : finalY2 + 15;
        doc.setFontSize(14);
        doc.setTextColor(30, 41, 59);
        doc.text('Attendance Summary', 14, startY);
        autoTable(doc, {
          startY: startY + 5,
          head: [['Employee', 'Department', 'Present', 'Absent', 'Half Day', 'Attendance %']],
          body: data.att.map(a => [
            a.name,
            a.department || '-',
            a.present || 0,
            a.absent || 0,
            a.half_day || 0,
            `${a.attendance_pct || 0}%`
          ]),
          styles: { fontSize: 9, cellPadding: 3 },
          headStyles: { fillColor: [99, 102, 241], textColor: 255 },
          alternateRowStyles: { fillColor: [241, 245, 249] },
        });
      }

      doc.save('epms-analytics-report.pdf');
      toast.success('Report downloaded successfully');
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error('Failed to export PDF: ' + err.message);
    }
  };

  if (loading) return <div>Loading reports...</div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Analytics & Reports</h1>
          <p className="text-slate-500">System-wide performance insights</p>
        </div>
        <button 
          onClick={exportPDF}
          className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 shadow-sm"
        >
          <Download size={20} /> Export PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Completion Trends */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="font-bold text-slate-900 mb-6">Task Completion Trends (Last 6 Months)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="total_tasks_completed" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Completed Tasks" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Project Efficiency */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="font-bold text-slate-900 mb-6">Top Projects Efficiency</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.eff.slice(0, 5)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `${val}%`} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="completion_pct" fill="#10b981" radius={[4, 4, 0, 0]} name="Completion %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Employee Workload Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">Employee Workload Distribution</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-sm font-semibold text-slate-600">
              <th className="px-6 py-4">Employee</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4 text-center">Projects</th>
              <th className="px-6 py-4 text-center">Total Tasks</th>
              <th className="px-6 py-4 text-center">Overdue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.workload.map(emp => (
              <tr key={emp.user_id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-bold text-slate-900">{emp.name}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{emp.department || '-'}</td>
                <td className="px-6 py-4 text-center font-medium text-slate-700">{emp.total_projects}</td>
                <td className="px-6 py-4 text-center font-bold text-primary-600">{emp.total_tasks}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${emp.overdue_tasks > 0 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                    {emp.overdue_tasks}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reports;
