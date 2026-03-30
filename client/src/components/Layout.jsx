import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, role } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: 'ri-dashboard-3-line', roles: ['admin', 'officer', 'admission_officer'] },
    { name: 'Master Setup', href: '/master-setup', icon: 'ri-settings-4-line', roles: ['admin'] },
    { name: 'Seat Matrix', href: '/seat-matrix', icon: 'ri-layout-grid-line', roles: ['admin'] },
    { name: 'Applicants', href: '/applicants', icon: 'ri-group-line', roles: ['admin', 'officer', 'admission_officer'] },
    { name: 'Admissions', href: '/admissions', icon: 'ri-graduation-cap-line', roles: ['admin', 'officer', 'admission_officer'] },
  ];

  const safeRole = role || 'admin'; // fallback if undefined
  const filteredNavigation = navigation.filter(item => item.roles.includes(safeRole));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <div className="hidden md:flex md:w-64 md:flex-col relative z-10 shadow-sm">
        <div className="flex flex-col flex-grow bg-white border-r border-gray-100">
          <div className="flex items-center h-16 border-b border-gray-100 px-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
                <i className="ri-school-line text-lg"></i>
              </div>
              <h1 className="text-lg font-bold text-gray-900 tracking-tight">
                EduMerge 
                <span className="text-blue-600 font-medium text-xs ml-2 bg-blue-50 px-1.5 py-0.5 rounded-full uppercase tracking-wide">AMS</span>
              </h1>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col pt-6 pb-4 overflow-y-auto">
            <nav className="flex-1 px-3 space-y-1">
              <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Main Menu</p>
              {filteredNavigation.map((item) => {
                const isActive = location.pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                      isActive 
                        ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100/50' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-transparent'
                    }`}
                  >
                    <i className={`${item.icon} mr-3 text-[1.15rem] leading-none ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-500'}`}></i>
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          
          <div className="flex-shrink-0 flex border-t border-gray-100 p-4">
            <button
              onClick={handleLogout}
              className="flex-shrink-0 w-full group flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <i className="ri-logout-box-r-line mr-2 text-lg text-gray-400 group-hover:text-red-500"></i>
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none">
          <div className="py-6 px-4 sm:px-6 md:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
