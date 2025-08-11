// app/dashboard/employees/page.tsx
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// Definisikan tipe untuk data karyawan
interface EmployeeData {
  id: string;
  name: string;
  email: string;
  employeeId?: string;
  position?: string;
  hireDate?: string;
  address?: string;
  phoneNumber?: string;
  maritalStatus?: string;
  identityCard?: string;
  idBadge?: string;
  certificate?: string;
  passbook?: string;
  status: string; // <<< TAMBAH STATUS
}

export default function EmployeeManagementPage() {
  const [employees, setEmployees] = useState<EmployeeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Client Component for Edit and Delete Actions (for Employee)
  function EmployeeActions({ employeeId }: { employeeId: string }) {
    const handleDelete = async () => {
      if (!confirm('Apakah Anda yakin ingin menghapus karyawan ini?')) {
        return;
      }
      try {
        const response = await fetch(`/api/employees/${employeeId}`, {
          method: 'DELETE',
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Gagal menghapus karyawan.');
        }
        alert('Karyawan berhasil dihapus!');
        router.refresh();
      } catch (error) {
        const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan tidak diketahui saat menghapus karyawan.';
        alert(errorMessage);
      }
    };

    return (
      <>
        <Link href={`/dashboard/employees/${employeeId}/edit`} className="text-indigo-600 hover:text-indigo-900 mr-3">
          Edit
        </Link>
        <button onClick={handleDelete} className="text-red-600 hover:text-red-900">
          Hapus
        </button>
      </>
    );
  }

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await fetch('/api/employees');
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Gagal mengambil daftar karyawan.');
        }
        const data: EmployeeData[] = await response.json();
        // Format hireDate untuk tampilan
        const formattedData = data.map((emp: EmployeeData) => ({
            ...emp,
            hireDate: emp.hireDate ? new Date(emp.hireDate).toLocaleDateString('id-ID') : '-',
        }));
        setEmployees(formattedData);
      } catch (error) {
        const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan tidak diketahui saat mengambil daftar karyawan.';
        setError(errorMessage);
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Manajemen Karyawan</h1>
        <Link href="/dashboard/employees/new" className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-md">
          Tambah Karyawan
        </Link>
      </div>
      <div className="overflow-x-auto bg-white shadow-md rounded-lg">
        {employees.length === 0 ? (
          <p className="p-5 text-gray-600 text-center">Belum ada data karyawan. Silakan tambahkan karyawan terlebih dahulu.</p>
        ) : (
          <table className="min-w-full leading-normal">
            <thead>
              <tr>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  No
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Nama
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Tgl Bergabung
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Alamat
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  No Telepon
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Posisi
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Sertifikat
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status Pernikahan
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Kartu Identitas
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  ID Badge
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Buku Tabungan
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status
                </th> {/* Tambahkan kolom status */}
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee, index) => (
                <tr key={employee.id}>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{index + 1}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{employee.name}</p>
                    <p className="text-gray-600 whitespace-no-wrap text-xs">{employee.email}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{employee.hireDate}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{employee.address || '-'}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{employee.phoneNumber || '-'}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{employee.position || '-'}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    {employee.certificate ? (
                      <a href={employee.certificate} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View</a>
                    ) : '-'}
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{employee.maritalStatus || '-'}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    {employee.identityCard ? (
                      <a href={employee.identityCard} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View</a>
                    ) : '-'}
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    {employee.idBadge ? (
                      <a href={employee.idBadge} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View</a>
                    ) : '-'}
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    {employee.passbook ? (
                      <a href={employee.passbook} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View</a>
                    ) : '-'}
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <span className={`relative inline-block px-3 py-1 font-semibold leading-tight ${employee.status === 'ACTIVE' ? 'text-green-900' : employee.status === 'INACTIVE' ? 'text-gray-900' : 'text-red-900'}`}>
                      <span aria-hidden className={`absolute inset-0 opacity-50 rounded-full ${employee.status === 'ACTIVE' ? 'bg-green-200' : employee.status === 'INACTIVE' ? 'bg-gray-200' : 'bg-red-200'}`}></span>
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
        )}
      </div>
      <div className="mt-6 flex justify-center">
        <Link href="/dashboard" className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800">
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}