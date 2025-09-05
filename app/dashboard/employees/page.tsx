'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// Definisikan tipe untuk data karyawan
interface EmployeeData {
  id: string;
  name: string;
  employeeId: string;
  position: string;
  hireDate: string;
  address: string;
  phoneNumber: string;
  maritalStatus: string;
  identityCard: string;
  idBadge: string;
  certificate: string;
  passbook: string;
  status: string;
}

// KOMPONEN MODAL GAMBAR
const ImageModal = ({ src, onClose }: { src: string; onClose: () => void; }) => {
  return (
    <div 
      onClick={onClose} 
      className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-50" // <--- PERUBAIKAN DI SINI
    >
      <div 
        onClick={(e) => e.stopPropagation()} 
        className="relative bg-white p-4 rounded-lg shadow-xl"
      >
        <img src={src} alt="Document Preview" className="max-h-[80vh] max-w-[90vw] h-auto w-auto" />
        <button 
          onClick={onClose} 
          className="absolute top-2 right-2 bg-white rounded-full p-1 text-black hover:bg-gray-200"
        >
          &#x2715; {/* Tombol close (X) */}
        </button>
      </div>
    </div>
  );
};


export default function EmployeeManagementPage() {
  const [employees, setEmployees] = useState<EmployeeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [modalImageSrc, setModalImageSrc] = useState<string | null>(null);

  // Komponen Aksi Edit dan Hapus
  function EmployeeActions({ employeeId }: { employeeId: string }) {
    const handleDelete = async () => {
      if (!confirm('Anda yakin ingin menonaktifkan karyawan ini?')) return;
      try {
        const response = await fetch(`/api/employees/${employeeId}`, { method: 'DELETE' });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Gagal menonaktifkan karyawan.');
        }
        alert('Karyawan berhasil dinonaktifkan!');
        router.refresh();
      } catch (err) {
        alert((err as Error).message);
      }
    };

    return (
      <>
        <Link href={`/dashboard/employees/${employeeId}/edit`} className="text-indigo-600 hover:text-indigo-900 mr-3">
          Edit
        </Link>
        <button onClick={handleDelete} className="text-red-600 hover:text-red-900">
          Non-aktifkan
        </button>
      </>
    );
  }

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await fetch('/api/employees');
        if (!response.ok) throw new Error('Gagal mengambil daftar karyawan.');
        const data: EmployeeData[] = await response.json();
        setEmployees(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, []);

  if (loading) return <div className="text-center py-10">Loading daftar karyawan...</div>;
  if (error) return <div className="text-center py-10 text-red-600">Error: {error}</div>;

  return (
    <div className="container mx-auto p-4">
      {modalImageSrc && <ImageModal src={modalImageSrc} onClose={() => setModalImageSrc(null)} />}
      
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Manajemen Karyawan</h1>
        <Link href="/dashboard/employees/new" className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-md">
          Tambah Karyawan
        </Link>
      </div>
      <div className="overflow-x-auto bg-white shadow-md rounded-lg">
        <table className="min-w-full leading-normal">
          <thead>
            <tr>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Nama</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Posisi</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Dokumen</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee.id}>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <p className="text-gray-900 whitespace-no-wrap font-semibold">{employee.name}</p>
                  <p className="text-gray-600 whitespace-no-wrap text-xs">{employee.employeeId}</p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <p className="text-gray-900 whitespace-no-wrap">{employee.position}</p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <div className="flex flex-col space-y-1">
                    <button onClick={() => setModalImageSrc(employee.identityCard)} className="text-blue-600 hover:underline text-left">View KTP</button>
                    <button onClick={() => setModalImageSrc(employee.idBadge)} className="text-blue-600 hover:underline text-left">View ID Badge</button>
                    <button onClick={() => setModalImageSrc(employee.certificate)} className="text-blue-600 hover:underline text-left">View Sertifikat</button>
                    <button onClick={() => setModalImageSrc(employee.passbook)} className="text-blue-600 hover:underline text-left">View Buku Tabungan</button>
                  </div>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <span className={`relative inline-block px-3 py-1 font-semibold leading-tight ${employee.status === 'ACTIVE' ? 'text-green-900' : 'text-gray-900'}`}>
                    <span aria-hidden className={`absolute inset-0 ${employee.status === 'ACTIVE' ? 'bg-green-200' : 'bg-gray-200'} opacity-50 rounded-full`}></span>
                    <span className="relative">{employee.status}</span>
                  </span>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <EmployeeActions employeeId={employee.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}