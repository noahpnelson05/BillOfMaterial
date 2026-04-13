import { NavLink, Outlet } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Projects', icon: '🗂️', end: true },
  { to: '/parts', label: 'Parts Library', icon: '🔩', end: false },
];

export default function Layout() {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-56 bg-blue-900 text-white flex flex-col shrink-0">
        <div className="px-5 py-5 border-b border-blue-800">
          <div className="text-xs font-semibold text-blue-300 uppercase tracking-widest mb-1">Dock Systems</div>
          <div className="text-lg font-bold leading-tight">Bill of Materials</div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-700 text-white'
                    : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                }`
              }
            >
              <span>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="px-5 py-4 border-t border-blue-800 text-xs text-blue-400">
          v1.0.0
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
