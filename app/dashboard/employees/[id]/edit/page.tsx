// app/dashboard/employees/[id]/edit/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Fungsi untuk kompresi gambar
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
        let { width, height } = img;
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
        const data = ctx?.canvas.toDataURL(file.type, 0.75);
        resolve(data || '');
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

interface EmployeeEditData {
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

export default function EditEmployeePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState('');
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
  const [status, setStatus] = useState('ACTIVE');

  useEffect(() => {
    if (!id) return;
    
    const fetchEmployee = async () => {
      try {
        const response = await fetch(`/api/employees/${id}`);
        if (!response.ok) {
          throw new Error('Gagal mengambil data karyawan.');
        }
        const data: EmployeeEditData = await response.json();
        setName(data.name);
        setEmployeeId(data.employeeId);
        setPosition(data.position);
        setHireDate(data.hireDate ? new Date(data.hireDate) : null);
        setAddress(data.address);
        setPhoneNumber(data.phoneNumber);
        setMaritalStatus(data.maritalStatus);
        setIdentityCard(data.identityCard);
        setIdBadge(data.idBadge);
        setCertificate(data.certificate);
        setPassbook(data.passbook);
        setStatus(data.status);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id]);
  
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
        setError('Gagal memproses gambar.');
        setState('');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!name || !employeeId || !position || !hireDate) {
      setError('Field yang wajib tidak boleh kosong.');
      return;
    }

    try {
      const payload = {
        name,
        employeeId,
        position,
        hireDate: hireDate.toISOString(),
        address,
        phoneNumber,
        maritalStatus,
        identityCard,
        idBadge,
        certificate,
        passbook,
        status,
      };

      const response = await fetch(`/api/employees/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Gagal mengupdate karyawan.');
      }
      setSuccess('Karyawan berhasil diupdate!');
      router.push('/dashboard/employees');
    } catch (err) {
      setError((err as Error).message);
    }
  };
  
  if (loading) return <div className="text-center py-10">Loading...</div>;

  if (error) {
    return (
        <div className="container mx-auto p-4 max-w-lg">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Edit Employee</h1>
            <div className="bg-white p-6 rounded-lg shadow-md text-red-600">
                <p className="font-bold text-lg">Error</p>
                <p>{error}</p>
                <Link href="/dashboard/employees" className="mt-4 inline-block text-blue-500 hover:text-blue-700">
                    Kembali ke Daftar Karyawan
                </Link>
            </div>
        </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-lg">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Edit Employee: {name}</h1>
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6 mb-8 grid grid-cols-2 gap-4">
        {success && <p className="text-green-600 mb-4 col-span-2">{success}</p>}
        {error && <p className="text-red-600 mb-4 col-span-2">{error}</p>}
        
        <div className="mb-4 col-span-2">
          <label htmlFor="name" className="block text-gray-700 text-sm font-bold mb-2">Name Employee:</label>
          <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" required />
        </div>
        
        <div className="mb-4">
            <label htmlFor="hireDate" className="block text-gray-700 text-sm font-bold mb-2">Hire Date:</label>
            <DatePicker id="hireDate" selected={hireDate} onChange={(date: Date | null) => setHireDate(date)} dateFormat="yyyy-MM-dd" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" placeholderText="Pilih tanggal" required />
        </div>

        <div className="mb-4">
            <label htmlFor="position" className="block text-gray-700 text-sm font-bold mb-2">Position:</label>
            <select id="position" value={position} onChange={(e) => setPosition(e.target.value)} className="shadow border rounded w-full py-2 px-3 text-gray-700" required>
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
            <input type="text" id="phoneNumber" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" placeholder="Contoh: 08123456789" required />
        </div>

        <div className="mb-4">
            <label htmlFor="maritalStatus" className="block text-gray-700 text-sm font-bold mb-2">Marital Status:</label>
            <select id="maritalStatus" value={maritalStatus} onChange={(e) => setMaritalStatus(e.target.value)} className="shadow border rounded w-full py-2 px-3 text-gray-700" required>
                <option value="">Pilih Status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
            </select>
        </div>

        <div className="mb-4 col-span-2">
            <label htmlFor="address" className="block text-gray-700 text-sm font-bold mb-2">Address:</label>
            <textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" rows={3} placeholder="Masukkan alamat lengkap" required />
        </div>

        <div className="mb-4">
            <label htmlFor="employeeId" className="block text-gray-700 text-sm font-bold mb-2">Employee ID (NIK):</label>
            <input type="text" id="employeeId" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" placeholder="Nomor Induk Karyawan" required />
        </div>
        
        <div className="mb-4">
            <label htmlFor="status" className="block text-gray-700 text-sm font-bold mb-2">Status Karyawan:</label>
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className="shadow border rounded w-full py-2 px-3 text-gray-700" required>
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="RESIGN">RESIGN</option>
                <option value="JOB_COMPLETE">JOB_COMPLETE</option>
                <option value="BLACKLIST">BLACKLIST</option>
            </select>
        </div>
        
        <div className="mb-4">
            <label htmlFor="idBadge" className="block text-gray-700 text-sm font-bold mb-2">Id Badge (Ganti Foto):</label>
            <input type="file" id="idBadge" accept="image/*" onChange={(e) => handleFileChange(e, setIdBadge)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" />
            {idBadge && <img src={idBadge} alt="ID Badge Preview" className="mt-2 h-20 object-contain" />}
        </div>
        
        <div className="mb-4">
            <label htmlFor="identityCard" className="block text-gray-700 text-sm font-bold mb-2">Identity Card (Ganti Foto):</label>
            <input type="file" id="identityCard" accept="image/*" onChange={(e) => handleFileChange(e, setIdentityCard)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" />
            {identityCard && <img src={identityCard} alt="Identity Card Preview" className="mt-2 h-20 object-contain" />}
        </div>

        <div className="mb-4">
            <label htmlFor="certificate" className="block text-gray-700 text-sm font-bold mb-2">Certificate (Ganti Foto):</label>
            <input type="file" id="certificate" accept="image/*" onChange={(e) => handleFileChange(e, setCertificate)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" />
            {certificate && <img src={certificate} alt="Certificate Preview" className="mt-2 h-20 object-contain" />}
        </div>

        <div className="mb-4">
            <label htmlFor="passbook" className="block text-gray-700 text-sm font-bold mb-2">Passbook (Ganti Foto):</label>
            <input type="file" id="passbook" accept="image/*" onChange={(e) => handleFileChange(e, setPassbook)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700" />
            {passbook && <img src={passbook} alt="Passbook Preview" className="mt-2 h-20 object-contain" />}
        </div>
        
        <div className="flex items-center justify-between col-span-2 mt-4">
          <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
            Save Changes
          </button>
          <Link href="/dashboard/employees" className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}