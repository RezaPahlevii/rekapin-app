// app/dashboard/page.tsx
'use client';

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

// Data dummy untuk chart, nanti bisa diganti dengan data dari API
const chartData = [
  { name: 'Jan', Gaji: 4000, Absensi: 2400 },
  { name: 'Feb', Gaji: 3000, Absensi: 1398 },
  { name: 'Mar', Gaji: 2000, Absensi: 9800 },
  { name: 'Apr', Gaji: 2780, Absensi: 3908 },
  { name: 'May', Gaji: 1890, Absensi: 4800 },
  { name: 'Jun', Gaji: 2390, Absensi: 3800 },
  { name: 'Jul', Gaji: 3490, Absensi: 4300 },
];

// Komponen kecil untuk kartu statistik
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
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>
      
      {/* Grid untuk Kartu Statistik & Grafik */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Kolom Kiri: Kartu Statistik */}
        <div className="lg:col-span-1 space-y-6">
          <StatCard title="Employees Active" value="57" icon={MdPeople} />
          <StatCard title="Employees Inactive" value="24" icon={MdPersonOff} />
          <StatCard title="Today's Attendance" value="53" icon={MdAccessTimeFilled} />
          <StatCard title="User Online" value="2" icon={MdOutlineOnlinePrediction} />
          <div className="bg-white p-5 rounded-lg shadow">
              <div className="flex items-center mb-2">
                <div className="p-3 bg-gray-100 rounded-full mr-4">
                    <MdVerifiedUser className="h-6 w-6 text-gray-600"/>
                </div>
                <h3 className="font-bold text-gray-700">Employees Status</h3>
              </div>
              <div className="space-y-2 mt-4 pl-4">
                <p className="flex justify-between text-sm"><span>Permanent</span> <span className="font-bold">6</span></p>
                <p className="flex justify-between text-sm"><span>Contract</span> <span className="font-bold">51</span></p>
              </div>
          </div>
        </div>

        {/* Kolom Kanan: Grafik */}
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