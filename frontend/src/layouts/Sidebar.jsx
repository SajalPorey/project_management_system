import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, ListTodo, FolderKanban, CalendarCheck, 
  CalendarClock, Users, Wallet, Building2, FileBarChart,
  LogOut, Briefcase
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ role }) => {
  const { logout } = useAuth();

  const getLinks = () => {
    const baseLinks = [{ name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }];
    
    if (role === 'employee') {
      return [
        ...baseLinks,
        { name: 'My Tasks', path: '/my-tasks', icon: ListTodo },
        { name: 'My Projects', path: '/my-projects', icon: FolderKanban },
        { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
        { name: 'Leave', path: '/leave', icon: CalendarClock },
      ];
    }
    if (role === 'manager') {
      return [
        ...baseLinks,
        { name: 'Projects', path: '/projects', icon: FolderKanban },
        { name: 'Clients', path: '/clients', icon: Briefcase },
        { name: 'Team', path: '/team', icon: Users },
        { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
        { name: 'Leave Approvals', path: '/leave-approvals', icon: CalendarClock },
        { name: 'Reports', path: '/reports', icon: FileBarChart },
      ];
    }
    if (role === 'hr') {
      return [
        ...baseLinks,
        { name: 'Employees', path: '/employees', icon: Users },
        { name: 'Departments', path: '/departments', icon: Building2 },
        { name: 'Projects', path: '/projects', icon: FolderKanban },
        { name: 'Clients', path: '/clients', icon: Briefcase },
        { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
        { name: 'Leave Approvals', path: '/leave-approvals', icon: CalendarClock },
        { name: 'Payroll', path: '/payroll', icon: Wallet },
        { name: 'Reports', path: '/reports', icon: FileBarChart },
      ];
    }
    return baseLinks;
  };

  const links = getLinks();

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col">
      <div className="p-6 font-bold text-2xl tracking-wide flex items-center gap-2">
        <span className="text-primary-500">E</span>PMS
      </div>
      <nav className="flex-1 px-4 py-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive ? 'bg-primary-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={20} />
              {link.name}
            </NavLink>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-left text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-colors"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
