// app/components/Sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { 
  MdDashboard, 
  MdSupervisedUserCircle, 
  MdWork, 
  MdInsertChart, 
  MdSettings, 
  MdLogout,
  MdCoPresent
} from 'react-icons/md';

// Definisikan tipe untuk setiap item menu
interface MenuItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

const menuItems: MenuItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: MdDashboard },
  { href: '/dashboard/users', label: 'Staff List', icon: MdSupervisedUserCircle },
  { href: '/dashboard/employees', label: 'Employee', icon: MdWork },
  { href: '/dashboard/attendance', label: 'Attendance', icon: MdCoPresent },
  { href: '/dashboard/reports', label: 'Report', icon: MdInsertChart },
  { href: '/dashboard/settings', label: 'Setting', icon: MdSettings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen bg-white shadow-md flex flex-col no-print">
      <div className="p-6 flex items-center justify-center border-b">
        {/* Placeholder untuk Logo atau Profil */}
        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
            <span className="text-gray-500">Logo</span>
        </div>
      </div>
      <nav className="flex-1 mt-4">
        <ul>
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href} className="mx-4 my-1">
                <Link
                  href={item.href}
                  className={`flex items-center p-3 rounded-lg transition-colors
                    ${isActive
                      ? 'bg-violet-100 text-violet-800 font-bold'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`
                  }
                >
                  <item.icon className="h-6 w-6 mr-3" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-4 border-t">
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full flex items-center p-3 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-700 transition-colors"
        >
          <MdLogout className="h-6 w-6 mr-3" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}