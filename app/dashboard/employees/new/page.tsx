// app/dashboard/employees/new/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Fungsi untuk kompresi gambar (menggunakan Canvas API)
const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const elem = document.createElement('canvas');
        // Ukuran target: Max 1024px di sisi terpanjang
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
        // Kualitas JPEG: 0.7-0.8 (70-80%)
        const data = ctx?.canvas.toDataURL(file.type, 0.7); // Output sebagai Base64 string
        resolve(data || '');
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

export default function AddEmployeePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [position, setPosition] = useState('');
  const [hireDate, setHireDate] = useState<Date | null>(null);
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');
  const [identityCard, setIdentityCard] = useState(''); // Akan jadi Base64 string
  const [idBadge, setIdBadge] = useState(''); // Akan jadi Base64 string
  const [certificate, setCertificate] = useState(''); // Akan jadi Base64 string
  const [passbook, setPassbook] = useState(''); // Akan jadi Base64 string

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Handle file input changes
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


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name || !email) {
      setError('Name Employee dan Email wajib diisi.');
      return;
    }
    if (hireDate && (!(hireDate instanceof Date) || isNaN(hireDate.getTime()))) {
        setError('Format Hire Date tidak valid.');
        return;
    }

    try {
      const payload = {
        name,
        email,
        employeeId: employeeId || undefined,
        position: position || undefined,
        hireDate: hireDate ? hireDate.toISOString() : undefined,
        address: address || undefined,
        phoneNumber: phoneNumber || undefined,
        maritalStatus: maritalStatus || undefined,
        // <<< FIELD DOKUMEN DALAM BENTUK BASE64 STRING >>>
        identityCard: identityCard || undefined, 
        idBadge: idBadge || undefined,           
        certificate: certificate || undefined,   
        passbook: passbook || undefined,         
      };

      const response = await fetch('/api/employees', {
        method: 'POST',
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
        throw new Error(errorData.message || 'Gagal menambahkan karyawan.');
      }

      setSuccess('Karyawan berhasil ditambahkan!');
      setName('');
      setEmail('');
      setEmployeeId('');
      setPosition('');
      setHireDate(null);
      setAddress('');
      setPhoneNumber('');
      setMaritalStatus('');
      setIdentityCard(''); // Reset Base64 string
      setIdBadge('');      // Reset Base64 string
      setCertificate('');  // Reset Base64 string
      setPassbook('');     // Reset Base64 string
      router.push('/dashboard/employees');
    } catch (error) {
      const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan tidak diketahui saat menambahkan karyawan.';
      console.error('Error adding employee:', error);
      setError(errorMessage);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-lg">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Add New Employee</h1>
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6 mb-8 grid grid-cols-2 gap-4">
        {success && <p className="text-green-600 mb-4 col-span-2">{success}</p>}
        {error && <p className="text-red-600 mb-4 col-span-2">{error}</p>}

        {/* Input Name Employee & Email (col-span-2) */}
        <div className="mb-4 col-span-2">
          <label htmlFor="name" className="block text-gray-700 text-sm font-bold mb-2">Name Employee:</label>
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

        {/* Input Hire Date, Position, Phone Number, Marital Status */}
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
          <select // <<< PERUBAHAN TIPE DARI INPUT MENJADI SELECT
            id="position"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          >
            <option value="">Pilih Posisi</option> {/* Opsi default */}
            <option value="Welder">Welder</option>
            <option value="Fitter 1">Fitter 1</option>
            <option value="Helper">Helper</option>
            <option value="Safety">Safety</option>
            <option value="Scaffolder">Scaffolder</option>
            {/* Opsi lain bisa ditambahkan di sini */}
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
          <label htmlFor="idBadge" className="block text-gray-700 text-sm font-bold mb-2">Id Badge (Foto):</label> {/* Label disesuaikan */}
          <input
            type="file" // <<< PERUBAHAN TIPE DARI 'text' KE 'file'
            id="idBadge"
            accept="image/*" // Hanya izinkan gambar
            onChange={(e) => handleFileChange(e, setIdBadge)} // Handle file change dengan kompresi
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
          {idBadge && <img src={idBadge} alt="ID Badge Preview" className="mt-2 h-20 object-contain" />}
        </div>

        <div className="mb-4">
          <label htmlFor="certificate" className="block text-gray-700 text-sm font-bold mb-2">Certificate (Foto):</label>
          <input
            type="file" // <<< PERUBAHAN TIPE DARI 'text' KE 'file'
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
            type="file" // <<< PERUBAHAN TIPE DARI 'text' KE 'file'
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
            type="file" // <<< PERUBAHAN TIPE DARI 'text' KE 'file'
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