// app/dashboard/attendance/new/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface EmployeeSelection {
  id: string;
  name: string;
  status: string; // Kita butuh status untuk filtering
}

interface ExistingAttendance {
  employeeId: string;
  date: string;
}

export default function AddAttendancePage() {
  const router = useRouter();
  const [employees, setEmployees] = useState<EmployeeSelection[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<EmployeeSelection[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [date, setDate] = useState<Date | null>(new Date());
  const [timeInMorning, setTimeInMorning] = useState<Date | null>(null);
  const [timeOutNoon, setTimeOutNoon] = useState<Date | null>(null);
  const [timeInAfternoon, setTimeInAfternoon] = useState<Date | null>(null);
  const [timeOutEvening, setTimeOutEvening] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [existingAttendances, setExistingAttendances] = useState<ExistingAttendance[]>([]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [employeesRes, attendanceRes] = await Promise.all([
          fetch('/api/employees'),
          fetch('/api/attendance')
        ]);

        if (!employeesRes.ok) throw new Error('Gagal mengambil daftar karyawan.');
        if (!attendanceRes.ok) throw new Error('Gagal mengambil daftar absensi.');

        const employeesData: EmployeeSelection[] = await employeesRes.json();
        const attendanceData: any[] = await attendanceRes.json();
        
        // PERBAIKAN UTAMA: Ambil hanya karyawan yang aktif
        const activeEmployees = employeesData.filter(emp => emp.status === 'ACTIVE');
        setEmployees(activeEmployees);
        
        const formattedAttendance = attendanceData.map(att => ({
          employeeId: att.employeeId,
          date: new Date(att.date).toISOString().split('T')[0],
        }));
        setExistingAttendances(formattedAttendance);

      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    if (!date) {
      setFilteredEmployees([]);
      return;
    }
    const selectedDateStr = date.toISOString().split('T')[0];
    
    // Filter karyawan yang aktif DAN belum diabsen pada tanggal yang dipilih
    const availableEmployees = employees.filter(employee => 
        !existingAttendances.some(att => att.employeeId === employee.id && att.date === selectedDateStr)
    );

    setFilteredEmployees(availableEmployees);

    // Otomatis pilih karyawan pertama jika ada
    if (availableEmployees.length > 0) {
        if (!availableEmployees.some(emp => emp.id === selectedEmployeeId)) {
            setSelectedEmployeeId(availableEmployees[0].id);
        }
    } else {
        setSelectedEmployeeId('');
    }

  }, [date, employees, existingAttendances]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!selectedEmployeeId || !date || !timeInMorning || !timeOutNoon || !timeInAfternoon || !timeOutEvening) {
      setError('Semua field wajib diisi.');
      return;
    }

    try {
      const payload = {
        employeeId: selectedEmployeeId,
        date: date.toISOString().split('T')[0],
        timeInMorning: timeInMorning.toTimeString().split(' ')[0],
        timeOutNoon: timeOutNoon.toTimeString().split(' ')[0],
        timeInAfternoon: timeInAfternoon.toTimeString().split(' ')[0],
        timeOutEvening: timeOutEvening.toTimeString().split(' ')[0],
      };

      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Gagal menambahkan absensi.');
      }
      setSuccess('Absensi berhasil ditambahkan!');
      router.push('/dashboard/attendance');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (loading) return <div className="text-center py-10">Loading data...</div>;

  return (
    <div className="container mx-auto p-4 max-w-md">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Input Absensi Harian</h1>
        <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6 mb-8">
            {success && <p className="text-green-600 mb-4">{success}</p>}
            {error && <p className="text-red-600 mb-4">{error}</p>}
            
            <div className="mb-4">
                <label htmlFor="employee" className="block text-gray-700 text-sm font-bold mb-2">Pilih Karyawan untuk Absensi:</label>
                <select 
                    id="employee" 
                    value={selectedEmployeeId} 
                    onChange={(e) => setSelectedEmployeeId(e.target.value)} 
                    className="shadow border rounded w-full py-2 px-3 text-gray-700"
                    disabled={filteredEmployees.length === 0}
                >
                    {filteredEmployees.length > 0 ? (
                        filteredEmployees.map(employee => (
                            <option key={employee.id} value={employee.id}>{employee.name}</option>
                        ))
                    ) : (
                        <option>Tidak ada karyawan aktif yang tersedia</option>
                    )}
                </select>
                {employees.length > 0 && filteredEmployees.length === 0 && (
                    <p className="text-red-500 text-xs mt-1">Semua karyawan aktif sudah diabsen untuk tanggal ini.</p>
                )}
            </div>

            <div className="mb-4">
                <label htmlFor="date" className="block text-gray-700 text-sm font-bold mb-2">Tanggal:</label>
                <DatePicker id="date" selected={date} onChange={(d: Date | null) => setDate(d)} dateFormat="yyyy-MM-dd" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
            </div>

            <div className="mb-4">
                <label htmlFor="timeInMorning" className="block text-gray-700 text-sm font-bold mb-2">Jam Masuk Pagi (HH:MM):</label>
                <DatePicker id="timeInMorning" selected={timeInMorning} onChange={(d) => setTimeInMorning(d)} showTimeSelect showTimeSelectOnly timeIntervals={15} timeCaption="Jam" dateFormat="HH:mm" timeFormat="HH:mm" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
            </div>
            
            <div className="mb-4">
                <label htmlFor="timeOutNoon" className="block text-gray-700 text-sm font-bold mb-2">Jam Keluar Siang (Istirahat) (HH:MM):</label>
                <DatePicker id="timeOutNoon" selected={timeOutNoon} onChange={(d) => setTimeOutNoon(d)} showTimeSelect showTimeSelectOnly timeIntervals={15} timeCaption="Jam" dateFormat="HH:mm" timeFormat="HH:mm" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
            </div>

            <div className="mb-4">
                <label htmlFor="timeInAfternoon" className="block text-gray-700 text-sm font-bold mb-2">Jam Masuk Sore (Setelah Istirahat) (HH:MM):</label>
                <DatePicker id="timeInAfternoon" selected={timeInAfternoon} onChange={(d) => setTimeInAfternoon(d)} showTimeSelect showTimeSelectOnly timeIntervals={15} timeCaption="Jam" dateFormat="HH:mm" timeFormat="HH:mm" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
            </div>

            <div className="mb-4">
                <label htmlFor="timeOutEvening" className="block text-gray-700 text-sm font-bold mb-2">Jam Pulang Sore (HH:MM):</label>
                <DatePicker id="timeOutEvening" selected={timeOutEvening} onChange={(d) => setTimeOutEvening(d)} showTimeSelect showTimeSelectOnly timeIntervals={15} timeCaption="Jam" dateFormat="HH:mm" timeFormat="HH:mm" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
            </div>

            <div className="flex items-center justify-between">
                <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
                    Simpan Absensi
                </button>
                <Link href="/dashboard/attendance" className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800">
                    Kembali ke Daftar
                </Link>
            </div>
        </form>
    </div>
  );
}