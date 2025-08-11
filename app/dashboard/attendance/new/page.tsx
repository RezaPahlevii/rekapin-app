// app/dashboard/attendance/new/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Definisikan tipe untuk karyawan yang akan dipilih
interface EmployeeSelection {
  id: string;
  name: string;
  email: string;
}

// Definisikan tipe untuk absensi yang sudah ada (hanya ID karyawan dan tanggal)
interface ExistingAttendance {
  employeeId: string;
  date: string; // Tanggal dalam format string YYYY-MM-DD
}

// Interface untuk data absensi mentah yang diterima dari API GET /api/attendance
interface RawAttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  timeInMorning?: string;
  timeOutNoon?: string;
  timeInAfternoon?: string;
  timeOutEvening?: string;
  employee: {
    id: string;
    name: string;
    email: string;
  };
}


export default function AddAttendancePage() {
  const router = useRouter();

  const [employees, setEmployees] = useState<EmployeeSelection[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<EmployeeSelection[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [date, setDate] = useState<Date | null>(null);
  const [timeInMorning, setTimeInMorning] = useState<Date | null>(null);
  const [timeOutNoon, setTimeOutNoon] = useState<Date | null>(null);
  const [timeInAfternoon, setTimeInAfternoon] = useState<Date | null>(null);
  const [timeOutEvening, setTimeOutEvening] = useState<Date | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loadingEmployees, setLoadingEmployees] = useState(true);

  const [existingAttendances, setExistingAttendances] = useState<ExistingAttendance[]>([]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const employeesResponse = await fetch('/api/employees');
        if (!employeesResponse.ok) {
          const errorData = await employeesResponse.json();
          throw new Error(errorData.message || 'Gagal mengambil daftar karyawan.');
        }
        const employeesData: EmployeeSelection[] = await employeesResponse.json();
        setEmployees(employeesData);

        const attendanceResponse = await fetch('/api/attendance');
        if (!attendanceResponse.ok) {
          const errorData = await attendanceResponse.json();
          throw new Error(errorData.message || 'Gagal mengambil daftar absensi yang sudah ada.');
        }
        const attendanceData: RawAttendanceRecord[] = await attendanceResponse.json();
        
        const formattedAttendance = attendanceData.map((att: RawAttendanceRecord) => ({
          employeeId: att.employeeId,
          date: new Date(att.date).toISOString().split('T')[0],
        }));
        setExistingAttendances(formattedAttendance);

        const today = new Date();
        setDate(today); // Set initial date to today

        const initialFilteredEmployees = employeesData.filter(employee =>
          // PERBAIKAN: Gunakan optional chaining atau pastikan date tidak null
          !formattedAttendance.some(att => att.employeeId === employee.id && att.date === (date?.toISOString().split('T')[0] || today.toISOString().split('T')[0]))
        );
        setFilteredEmployees(initialFilteredEmployees);
        if (initialFilteredEmployees.length > 0) {
          setSelectedEmployeeId(initialFilteredEmployees[0].id);
        } else if (employeesData.length > 0) {
          setSelectedEmployeeId(employeesData[0].id);
        }

      } catch (error) {
        const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan tidak diketahui saat mengambil data awal.';
        setError(errorMessage);
      } finally {
        setLoadingEmployees(false);
      }
    };

    fetchInitialData();
  }, []);


  useEffect(() => {
    if (employees.length === 0 || date === null) { // date can be null here
        setFilteredEmployees([]); // Clear filtered users if date is null
        setSelectedEmployeeId(''); // Clear selection
        return;
    }

    const todayDateString = date.toISOString().split('T')[0]; // Safe now due to null check above

    const currentFilteredEmployees = employees.filter(employee =>
      !existingAttendances.some(att => att.employeeId === employee.id && att.date === todayDateString)
    );
    setFilteredEmployees(currentFilteredEmployees);

    if (currentFilteredEmployees.length > 0 && !currentFilteredEmployees.some(employee => employee.id === selectedEmployeeId)) {
      setSelectedEmployeeId(currentFilteredEmployees[0].id);
    } else if (currentFilteredEmployees.length === 0 && employees.length > 0) {
      setSelectedEmployeeId('');
    } else if (currentFilteredEmployees.length === 0 && employees.length === 0) {
      setSelectedEmployeeId('');
    }

  }, [date, employees, existingAttendances, selectedEmployeeId]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validasi awal untuk field wajib termasuk objek Date tidak null
    if (!selectedEmployeeId || date === null || timeInMorning === null || timeOutNoon === null || timeInAfternoon === null || timeOutEvening === null) {
        setError('Semua field wajib diisi.');
        return;
    }

    // Validasi tambahan: Pastikan semua jam dan tanggal adalah objek Date yang valid
    if (isNaN(date.getTime()) ||
        isNaN(timeInMorning.getTime()) ||
        isNaN(timeOutNoon.getTime()) ||
        isNaN(timeInAfternoon.getTime()) ||
        isNaN(timeOutEvening.getTime())) {
      setError('Format tanggal atau jam tidak valid. Harap gunakan pemilih waktu.');
      return;
    }

    // Cek apakah ada karyawan yang bisa dipilih untuk absensi (setelah semua validasi utama)
    if (filteredEmployees.length === 0 && employees.length > 0 && existingAttendances.some(att => att.date === date.toISOString().split('T')[0] && employees.some(emp => emp.id === att.employeeId))) {
      setError('Semua karyawan sudah diinput absensinya untuk tanggal ini. Pilih tanggal lain.');
      return;
    }
    

    try {
      // PERBAIKAN: Pastikan `date` dan `time` objek Date tidak null sebelum memanggil metode
      const payload = {
        employeeId: selectedEmployeeId,
        date: date.toISOString().split('T')[0],
        timeInMorning: timeInMorning.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        timeOutNoon: timeOutNoon.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        timeInAfternoon: timeInAfternoon.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        timeOutEvening: timeOutEvening.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      };

      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 409) {
          throw new Error(errorData.message || 'Absensi untuk karyawan dan tanggal ini sudah ada.');
        }
        throw new Error(errorData.message || 'Gagal menambahkan absensi.');
      }

      setSuccess('Absensi berhasil ditambahkan!');
      setTimeInMorning(null);
      setTimeOutNoon(null);
      setTimeInAfternoon(null);
      setTimeOutEvening(null);

      setExistingAttendances(prev => [...prev, { employeeId: selectedEmployeeId, date: date.toISOString().split('T')[0] }]);

      router.push('/dashboard/attendance');
    } catch (error) {
      const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan tidak diketahui saat menambahkan absensi.';
      setError(errorMessage);
    }
  };

  if (loadingEmployees) {
    return <div className="container mx-auto p-4 max-w-md text-center">Loading employees for attendance...</div>;
  }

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
            className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required={filteredEmployees.length > 0}
            disabled={filteredEmployees.length === 0 && employees.length > 0}
          >
            {filteredEmployees.length === 0 && employees.length > 0 ? (
              <option value="">Semua karyawan sudah diinput absensinya untuk tanggal ini</option>
            ) : (
              filteredEmployees.map(employee => (
                <option key={employee.id} value={employee.id}>{employee.name} ({employee.email})</option>
              ))
            )}
            {filteredEmployees.length === 0 && employees.length === 0 && (
              <option value="">Tidak ada karyawan tersedia</option>
            )}
          </select>
          {filteredEmployees.length === 0 && employees.length > 0 && (
             <p className="text-red-500 text-sm mt-2">Penting: Semua karyawan sudah diinput absensinya untuk tanggal ini. Pilih tanggal lain.</p>
          )}
          {filteredEmployees.length === 0 && employees.length === 0 && !loadingEmployees && (
            <p className="text-red-500 text-sm mt-2">Belum ada karyawan yang terdaftar. Harap tambahkan karyawan terlebih dahulu di bagian Manajemen Karyawan.</p>
          )}
        </div>

        {/* --- Date Picker --- */}
        <div className="mb-4">
          <label htmlFor="date" className="block text-gray-700 text-sm font-bold mb-2">Tanggal:</label>
          <DatePicker
            id="date"
            selected={date}
            onChange={(d: Date | null) => setDate(d)}
            dateFormat="yyyy-MM-dd"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>

        {/* Input Jam Masuk, Istirahat, Pulang --- Time Pickers --- */}
        <div className="mb-4">
          <label htmlFor="timeInMorning" className="block text-gray-700 text-sm font-bold mb-2">Jam Masuk Pagi (HH:MM):</label>
          <DatePicker
            id="timeInMorning"
            selected={timeInMorning}
            onChange={(d: Date | null) => setTimeInMorning(d)}
            showTimeSelect
            showTimeSelectOnly
            timeIntervals={15}
            timeCaption="Jam"
            dateFormat="HH:mm"
            timeFormat="HH:mm"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="timeOutNoon" className="block text-gray-700 text-sm font-bold mb-2">Jam Keluar Siang (Istirahat) (HH:MM):</label>
          <DatePicker
            id="timeOutNoon"
            selected={timeOutNoon}
            onChange={(d: Date | null) => setTimeOutNoon(d)}
            showTimeSelect
            showTimeSelectOnly
            timeIntervals={15}
            timeCaption="Jam"
            dateFormat="HH:mm"
            timeFormat="HH:mm"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="timeInAfternoon" className="block text-gray-700 text-sm font-bold mb-2">Jam Masuk Sore (Setelah Istirahat) (HH:MM):</label>
          <DatePicker
            id="timeInAfternoon"
            selected={timeInAfternoon}
            onChange={(d: Date | null) => setTimeInAfternoon(d)}
            showTimeSelect
            showTimeSelectOnly
            timeIntervals={15}
            timeCaption="Jam"
            dateFormat="HH:mm"
            timeFormat="HH:mm"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="timeOutEvening" className="block text-gray-700 text-sm font-bold mb-2">Jam Pulang Sore (HH:MM):</label>
          <DatePicker
            id="timeOutEvening"
            selected={timeOutEvening}
            onChange={(d: Date | null) => setTimeOutEvening(d)}
            showTimeSelect
            showTimeSelectOnly
            timeIntervals={15}
            timeCaption="Jam"
            dateFormat="HH:mm"
            timeFormat="HH:mm"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>

        <div className="flex items-center justify-between">
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Simpan Absensi
          </button>
          <Link href="/dashboard" className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800">
            Kembali ke Dashboard
          </Link>
        </div>
      </form>
    </div>
  );
}