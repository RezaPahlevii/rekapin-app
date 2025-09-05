// app/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { 
  MdPeople, 
  MdPersonOff, 
  MdAccessTimeFilled, 
  MdOutlineOnlinePrediction,
  MdVerifiedUser
} from 'react-icons/md';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

// Tipe untuk data statistik
interface DashboardStats {
  employeeActiveCount: number;
  employeeInactiveCount: number;
  todayAttendanceCount: number;
  onlineUserCount: number;
}

// Data dummy untuk chart
const chartData = [
  { name: 'Jan', Gaji: 4000, Absensi: 2400 },
  { name: 'Feb', Gaji: 3000, Absensi: 1398 },
  { name: 'Mar', Gaji: 2000, Absensi: 9800 },
  { name: 'Apr', Gaji: 2780, Absensi: 3908 },
  { name: 'May', Gaji: 1890, Absensi: 4800 },
  { name: 'Jun', Gaji: 2390, Absensi: 3800 },
  { name: 'Jul', Gaji: 3490, Absensi: 4300 },
];

const StatCard = ({ title, value, icon: Icon }: { title: string, value: string, icon: React.ElementType }) => (
  <div className="bg-white p-5 rounded-lg shadow flex items-center">
    <div className="p-3 bg-gray-100 rounded-full mr-4">
      <Icon className="h-6 w-6 text-gray-600" />
    </div>
    <div>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/dashboard/stats');
        if (!response.ok) {
          throw new Error('Gagal memuat data statistik');
        }
        const data: DashboardStats = await response.json();
        setStats(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const loadingValue = '...';

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>
      
      {error && <p className="text-red-500 bg-red-100 p-4 rounded-lg mb-6">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <StatCard title="Employees Active" value={loading ? loadingValue : String(stats?.employeeActiveCount ?? 0)} icon={MdPeople} />
          <StatCard title="Employees Inactive" value={loading ? loadingValue : String(stats?.employeeInactiveCount ?? 0)} icon={MdPersonOff} />
          <StatCard title="Today's Attendance" value={loading ? loadingValue : String(stats?.todayAttendanceCount ?? 0)} icon={MdAccessTimeFilled} />
          <StatCard title="User Online" value={loading ? loadingValue : String(stats?.onlineUserCount ?? 0)} icon={MdOutlineOnlinePrediction} />
          
          <div className="bg-white p-5 rounded-lg shadow">
            <div className="flex items-center mb-2">
              <div className="p-3 bg-gray-100 rounded-full mr-4">
                  <MdVerifiedUser className="h-6 w-6 text-gray-600"/>
              </div>
              <h3 className="font-bold text-gray-700">Employees Status</h3>
            </div>
            <div className="space-y-2 mt-4 pl-4">
              <p className="flex justify-between text-sm"><span>Permanent</span> <span className="font-bold">6</span></p>
              <p className="flex justify-between text-sm"><span>Contract</span> <span className="font-bold">{loading ? loadingValue : String(stats?.employeeActiveCount ?? 0)}</span></p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-5 rounded-lg shadow">
            <h3 className="font-bold text-gray-700 mb-4">Monthly Payroll Expenditure Summary</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Gaji" stroke="#8884d8" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white p-5 rounded-lg shadow">
            <h3 className="font-bold text-gray-700 mb-4">Monthly Attendance Summary</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Absensi" stroke="#82ca9d" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}