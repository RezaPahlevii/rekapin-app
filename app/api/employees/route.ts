// app/api/employees/route.ts
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { createAuditLog } from '@/app/lib/audit-log-utils';

const prisma = new PrismaClient();

// Skema validasi untuk data karyawan baru menggunakan Zod
const employeeSchema = z.object({
  name: z.string().min(1, 'Nama wajib diisi.'),
  employeeId: z.string().min(1, 'Employee ID wajib diisi.'),
  position: z.string().min(1, 'Posisi wajib diisi.'),
  hireDate: z.string().datetime('Format tanggal tidak valid.'),
  address: z.string().min(1, 'Alamat wajib diisi.'),
  phoneNumber: z.string().min(1, 'Nomor telepon wajib diisi.'),
  maritalStatus: z.string().min(1, 'Status pernikahan wajib diisi.'),
  identityCard: z.string().min(1, 'Identity Card wajib diisi.'),
  idBadge: z.string().min(1, 'ID Badge wajib diisi.'),
  certificate: z.string().min(1, 'Sertifikat wajib diisi.'),
  passbook: z.string().min(1, 'Buku Tabungan wajib diisi.'),
});

// GET: Mengambil daftar semua karyawan
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const allowedRoles = ['ADMIN', 'OWNER', 'SUPER_ADMIN'];

    if (!session?.user?.role || !allowedRoles.includes(session.user.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient role' }, { status: 403 });
    }

    const employees = await prisma.employee.findMany({
      orderBy: { name: 'asc' },
    });

    // Mengonversi Date ke ISO string, cara aman untuk serialisasi
    const formattedEmployees = employees.map(emp => ({
      ...emp,
      hireDate: emp.hireDate.toISOString(),
      createdAt: emp.createdAt.toISOString(),
      updatedAt: emp.updatedAt.toISOString(),
    }));

    return NextResponse.json(formattedEmployees);
  } catch (error) {
    console.error('Error fetching employees list:', error);
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}

// POST: Menambahkan karyawan baru
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const performedByUserId = session?.user?.id;

  if (session?.user?.role !== 'SUPER_ADMIN') {
    await createAuditLog('UNAUTHORIZED_CREATE_EMPLOYEE', performedByUserId, 'Employee', null, null, { attempt: 'User is not SUPER_ADMIN' });
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validation = employeeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: 'Data tidak valid.', errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }

    const { employeeId } = validation.data;

    const existingEmployeeById = await prisma.employee.findUnique({
      where: { employeeId },
    });

    if (existingEmployeeById) {
      await createAuditLog('FAILED_CREATE_EMPLOYEE_DUPLICATE_ID', performedByUserId, 'Employee', null, { employeeId }, null);
      return NextResponse.json({ message: 'Employee ID sudah terdaftar.' }, { status: 409 });
    }

    const newEmployee = await prisma.employee.create({
      data: {
        ...validation.data,
        status: 'ACTIVE',
      },
    });

    const logData = {
        ...newEmployee,
        hireDate: newEmployee.hireDate.toISOString(),
        createdAt: newEmployee.createdAt.toISOString(),
        updatedAt: newEmployee.updatedAt.toISOString(),
    };

    await createAuditLog('CREATE_EMPLOYEE_SUCCESS', performedByUserId, 'Employee', newEmployee.id, null, logData);
    
    return NextResponse.json(newEmployee, { status: 201 });

  } catch (error) {
    console.error('Error adding employee:', error);
    await createAuditLog('CREATE_EMPLOYEE_SERVER_ERROR', performedByUserId, 'Employee', null, null, { error: (error as Error).message });
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}