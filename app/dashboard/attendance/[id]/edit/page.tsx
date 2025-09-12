'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface Employee {
    id: string;
    name: string;
}

interface AttendanceData {
    id: string;
    employeeId: string;
    date: string;
    timeInMorning: string;
    timeOutNoon: string;
    timeInAfternoon: string;
    timeOutEvening: string;
    employee: Employee;
}

export default function EditAttendancePage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [employeeName, setEmployeeName] = useState('');
    const [date, setDate] = useState<Date | null>(null);
    const [timeInMorning, setTimeInMorning] = useState<Date | null>(null);
    const [timeOutNoon, setTimeOutNoon] = useState<Date | null>(null);
    const [timeInAfternoon, setTimeInAfternoon] = useState<Date | null>(null);
    const [timeOutEvening, setTimeOutEvening] = useState<Date | null>(null);

    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        if (!id) return;

        const fetchAttendanceData = async () => {
            try {
                const response = await fetch(`/api/attendance/${id}`);
                if (!response.ok) {
                    throw new Error('Gagal mengambil data absensi.');
                }
                const data: AttendanceData = await response.json();
                
                const empResponse = await fetch(`/api/employees/${data.employeeId}`);
                if(!empResponse.ok) throw new Error('Gagal mengambil data karyawan.');
                const empData: { name: string } = await empResponse.json();

                setEmployeeName(empData.name);
                setDate(new Date(data.date));
                setTimeInMorning(data.timeInMorning ? new Date(data.timeInMorning) : null);
                setTimeOutNoon(data.timeOutNoon ? new Date(data.timeOutNoon) : null);
                setTimeInAfternoon(data.timeInAfternoon ? new Date(data.timeInAfternoon) : null);
                setTimeOutEvening(data.timeOutEvening ? new Date(data.timeOutEvening) : null);

            } catch (err) {
                setError((err as Error).message);
            } finally {
                setLoading(false);
            }
        };

        fetchAttendanceData();
    }, [id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (!date || !timeInMorning || !timeOutNoon || !timeInAfternoon || !timeOutEvening) {
            setError('Semua field wajib diisi.');
            return;
        }

        try {
            const payload = {
                date: date.toISOString().split('T')[0], // Kirim hanya tanggal
                timeInMorning: timeInMorning.toISOString(),
                timeOutNoon: timeOutNoon.toISOString(),
                timeInAfternoon: timeInAfternoon.toISOString(),
                timeOutEvening: timeOutEvening.toISOString(),
            };

            const response = await fetch(`/api/attendance/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Gagal mengupdate absensi.');
            }
            setSuccess('Absensi berhasil diupdate!');
            router.push('/dashboard/attendance');
        } catch (err) {
            setError((err as Error).message);
        }
    };

    if (loading) return <div className="text-center py-10">Loading data absensi...</div>;

    return (
        <div className="container mx-auto p-4 max-w-md">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Edit Absensi Harian</h1>
            <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6 mb-8">
                {success && <p className="text-green-600 mb-4">{success}</p>}
                {error && <p className="text-red-600 mb-4">{error}</p>}
                
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">Karyawan:</label>
                    <input type="text" value={employeeName} disabled className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-gray-200 leading-tight" />
                </div>
                
                <div className="mb-4">
                    <label htmlFor="date" className="block text-gray-700 text-sm font-bold mb-2">Tanggal:</label>
                    <DatePicker id="date" selected={date} onChange={(d: Date | null) => setDate(d)} dateFormat="yyyy-MM-dd" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
                </div>
                
                <div className="mb-4">
                    <label htmlFor="timeInMorning" className="block text-gray-700 text-sm font-bold mb-2">Jam Masuk Pagi (HH:MM):</label>
                    <DatePicker id="timeInMorning" selected={timeInMorning} onChange={(d: Date | null) => setTimeInMorning(d)} showTimeSelect showTimeSelectOnly timeIntervals={15} timeCaption="Jam" dateFormat="HH:mm" timeFormat="HH:mm" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
                </div>

                <div className="mb-4">
                    <label htmlFor="timeOutNoon" className="block text-gray-700 text-sm font-bold mb-2">Jam Keluar Siang (Istirahat) (HH:MM):</label>
                    <DatePicker id="timeOutNoon" selected={timeOutNoon} onChange={(d: Date | null) => setTimeOutNoon(d)} showTimeSelect showTimeSelectOnly timeIntervals={15} timeCaption="Jam" dateFormat="HH:mm" timeFormat="HH:mm" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
                </div>

                <div className="mb-4">
                    <label htmlFor="timeInAfternoon" className="block text-gray-700 text-sm font-bold mb-2">Jam Masuk Sore (Setelah Istirahat) (HH:MM):</label>
                    <DatePicker id="timeInAfternoon" selected={timeInAfternoon} onChange={(d: Date | null) => setTimeInAfternoon(d)} showTimeSelect showTimeSelectOnly timeIntervals={15} timeCaption="Jam" dateFormat="HH:mm" timeFormat="HH:mm" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
                </div>

                <div className="mb-4">
                    <label htmlFor="timeOutEvening" className="block text-gray-700 text-sm font-bold mb-2">Jam Pulang Sore (HH:MM):</label>
                    <DatePicker id="timeOutEvening" selected={timeOutEvening} onChange={(d: Date | null) => setTimeOutEvening(d)} showTimeSelect showTimeSelectOnly timeIntervals={15} timeCaption="Jam" dateFormat="HH:mm" timeFormat="HH:mm" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
                </div>
                
                <div className="flex items-center justify-between">
                    <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
                        Update Absensi
                    </button>
                    <Link href="/dashboard/attendance" className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800">
                        Batal
                    </Link>
                </div>
            </form>
        </div>
    );
}