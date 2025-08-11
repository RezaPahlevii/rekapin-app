// app/dashboard/employees/[id]/edit/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Fungsi untuk kompresi gambar (sama seperti di new/page.tsx)
const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const elem = document.createElement('canvas');
        const maxWidth = 1024;
        const maxHeight = 1024;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }
        elem.width = width;
        elem.height = height;
        const ctx = elem.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const data = ctx?.canvas.toDataURL(file.type, 0.7);
        resolve(data || '');
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

// Definisikan tipe untuk data karyawan yang akan diedit
interface EmployeeEditData {
  id: string;
  name: string;
  email: string;
  employeeId?: string;
  position?: string;
  hireDate?: string; // Akan berupa string ISO dari API
  address?: string;
  phoneNumber?: string;
  maritalStatus?: string;
  identityCard?: string; // Base64 string
  idBadge?: string;      // Base64 string
  certificate?: string;  // Base64 string
  passbook?: string;     // Base64 string
}

export default function EditEmployeePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();
  const [employee, setEmployee] = useState<EmployeeEditData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [position, setPosition] = useState('');
  const [hireDate, setHireDate] = useState<Date | null>(null);
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');
  const [identityCard, setIdentityCard] = useState('');
  const [idBadge, setIdBadge] = useState('');
  const [certificate, setCertificate] = useState('');
  const [passbook, setPassbook] = useState('');

  // Handle file input changes (sama seperti di new/page.tsx)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, setState: React.Dispatch<React.SetStateAction<string>>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Hanya file gambar yang diizinkan.');
        setState('');
        return;
      }
      try {
        const compressedBase64 = await compressImage(file);
        setState(compressedBase64);
        setError(null);
      } catch (err) {
        setError('Gagal mengompresi gambar.');
        setState('');
      }
    }
  };


  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await fetch(`/api/employees/${id}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Gagal mengambil data karyawan.');
        }
        const employeeData: EmployeeEditData = await response.json();
        setEmployee(employeeData);

        setName(employeeData.name);
        setEmail(employeeData.email);
        setEmployeeId(employeeData.employeeId || '');
        setPosition(employeeData.position || '');
        setHireDate(employeeData.hireDate ? new Date(employeeData.hireDate) : null);
        setAddress(employeeData.address || '');
        setPhoneNumber(employeeData.phoneNumber || '');
        setMaritalStatus(employeeData.maritalStatus || '');
        setIdentityCard(employeeData.identityCard || '');
        setIdBadge(employeeData.idBadge || '');
        setCertificate(employeeData.certificate || '');
        setPassbook(employeeData.passbook || '');
      } catch (error) {
        const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan tidak diketahui saat mengambil data karyawan.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!employee) {
      setError('Data karyawan tidak ditemukan untuk diupdate.');
      return;
    }
    if (!name || !email) {
      setError('Nama dan Email wajib diisi.');
      return;
    }
    if (hireDate && (!(hireDate instanceof Date) || isNaN(hireDate.getTime()))) {
        setError('Format Tanggal Bergabung tidak valid.');
        return;
    }

    try {
      const payload = {
        name,
        email,
        employeeId: employeeId || undefined,
        position: position || undefined,
        hireDate: hireDate ? hireDate.toISOString() : undefined,
        address,
        phoneNumber,
        maritalStatus,
        identityCard,
        idBadge,
        certificate,
        passbook,
      };

      const response = await fetch(`/api/employees/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 409) {
            throw new Error(errorData.message || 'Email atau ID Karyawan sudah terdaftar.');
        }
        throw new Error(errorData.message || 'Gagal mengupdate karyawan.');
      }

      setSuccess('Karyawan berhasil diupdate!');
      router.push('/dashboard/employees');
    } catch (error) {
      const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan tidak diketahui saat mengupdate karyawan.';
      console.error('Error updating employee:', error);
      setError(errorMessage);
    }
  };

  if (loading) return <div className="text-center py-10">Loading data karyawan...</div>;
  if (error) return <div className="text-center py-10 text-red-600">Error: {error}</div>;
  if (!employee) return <div className="text-center py-10 text-gray-600">Karyawan tidak ditemukan.</div>;


  return (
    <div className="container mx-auto p-4 max-w-lg">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Edit Karyawan: {employee.name}</h1>
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6 mb-8 grid grid-cols-2 gap-4">
        {success && <p className="text-green-600 mb-4 col-span-2">{success}</p>}
        {error && <p className="text-red-600 mb-4 col-span-2">{error}</p>}

        {/* Input Name & Email (col-span-2) */}
        <div className="mb-4 col-span-2">
          <label htmlFor="name" className="block text-gray-700 text-sm font-bold mb-2">Nama Karyawan:</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>

        <div className="mb-4 col-span-2">
          <label htmlFor="email" className="block text-gray-700 text-sm font-bold mb-2">Email:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>

        {/* Input 2 Kolom per Baris */}
        <div className="mb-4">
          <label htmlFor="hireDate" className="block text-gray-700 text-sm font-bold mb-2">Hire Date:</label>
          <DatePicker
            id="hireDate"
            selected={hireDate}
            onChange={(d: Date | null) => setHireDate(d)}
            dateFormat="yyyy-MM-dd"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholderText="Pilih tanggal"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="position" className="block text-gray-700 text-sm font-bold mb-2">Position:</label>
          <select
            id="position"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          >
            <option value="">Pilih Posisi</option>
            <option value="Welder">Welder</option>
            <option value="Fitter 1">Fitter 1</option>
            <option value="Helper">Helper</option>
            <option value="Safety">Safety</option>
            <option value="Scaffolder">Scaffolder</option>
          </select>
        </div>

        <div className="mb-4">
          <label htmlFor="phoneNumber" className="block text-gray-700 text-sm font-bold mb-2">Phone Number:</label>
          <input
            type="text"
            id="phoneNumber"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Contoh: 08123456789"
          />
        </div>
        
        <div className="mb-4">
          <label htmlFor="maritalStatus" className="block text-gray-700 text-sm font-bold mb-2">Marital Status:</label>
          <select
            id="maritalStatus"
            value={maritalStatus}
            onChange={(e) => setMaritalStatus(e.target.value)}
            className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          >
            <option value="">Pilih Status</option>
            <option value="Single">Single</option>
            <option value="Married">Married</option>
            <option value="Divorced">Divorced</option>
            <option value="Widowed">Widowed</option>
          </select>
        </div>

        {/* Input Address (col-span-2) */}
        <div className="mb-4 col-span-2">
          <label htmlFor="address" className="block text-gray-700 text-sm font-bold mb-2">Address:</label>
          <textarea
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            rows={3}
            placeholder="Masukkan alamat lengkap"
          />
        </div>

        {/* Input Identity Card, Id Badge, Certificate, Passbook - SEKARANG FILE INPUT */}
        <div className="mb-4">
          <label htmlFor="employeeId" className="block text-gray-700 text-sm font-bold mb-2">Employee ID (NIK/Opsional):</label>
          <input
            type="text"
            id="employeeId"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Nomor Induk Karyawan (NIK)"
          />
        </div>
        <div className="mb-4">
          <label htmlFor="idBadge" className="block text-gray-700 text-sm font-bold mb-2">Id Badge (Foto):</label>
          <input
            type="file"
            id="idBadge"
            accept="image/*"
            onChange={(e) => handleFileChange(e, setIdBadge)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
          {idBadge && <img src={idBadge} alt="ID Badge Preview" className="mt-2 h-20 object-contain" />}
        </div>

        <div className="mb-4">
          <label htmlFor="certificate" className="block text-gray-700 text-sm font-bold mb-2">Certificate (Foto):</label>
          <input
            type="file"
            id="certificate"
            accept="image/*"
            onChange={(e) => handleFileChange(e, setCertificate)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
          {certificate && <img src={certificate} alt="Certificate Preview" className="mt-2 h-20 object-contain" />}
        </div>
        <div className="mb-4">
          <label htmlFor="passbook" className="block text-gray-700 text-sm font-bold mb-2">Passbook (Foto Rekening):</label>
          <input
            type="file"
            id="passbook"
            accept="image/*"
            onChange={(e) => handleFileChange(e, setPassbook)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
          {passbook && <img src={passbook} alt="Passbook Preview" className="mt-2 h-20 object-contain" />}
        </div>

        <div className="mb-4">
          <label htmlFor="identityCard" className="block text-gray-700 text-sm font-bold mb-2">Identity Card (Foto):</label>
          <input
            type="file"
            id="identityCard"
            accept="image/*"
            onChange={(e) => handleFileChange(e, setIdentityCard)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
          {identityCard && <img src={identityCard} alt="Identity Card Preview" className="mt-2 h-20 object-contain" />}
        </div>

        {/* Tombol Aksi */}
        <div className="flex items-center justify-between col-span-2 mt-4">
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Save
          </button>
          <Link href="/dashboard/employees" className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}