// app/api/employees/[id]/route.ts
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { createAuditLog } from '@/app/lib/audit-log-utils';

const prisma = new PrismaClient();

// Skema validasi untuk update data karyawan
const updateEmployeeSchema = z.object({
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
  status: z.enum(['ACTIVE', 'INACTIVE', 'RESIGN', 'JOB_COMPLETE', 'BLACKLIST']),
});


// GET: Mengambil detail karyawan
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    if (!id || id === 'undefined') {
      return NextResponse.json({ message: 'Employee ID tidak valid.' }, { status: 400 });
    }

    const employee = await prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      return NextResponse.json({ message: 'Karyawan tidak ditemukan.' }, { status: 404 });
    }

    const formattedEmployee = {
      ...employee,
      hireDate: employee.hireDate.toISOString(),
      createdAt: employee.createdAt.toISOString(),
      updatedAt: employee.updatedAt.toISOString(),
    };

    return NextResponse.json(formattedEmployee, { status: 200 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server.';
    console.error('Error fetching employee:', error);
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}

// PUT: Mengupdate karyawan
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const performedByUserId = session?.user?.id;

  if (session?.user?.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const { id } = params;
    const oldEmployee = await prisma.employee.findUnique({ where: { id } });
    if (!oldEmployee) {
      return NextResponse.json({ message: 'Karyawan tidak ditemukan untuk diupdate.' }, { status: 404 });
    }

    const body = await req.json();
    const validation = updateEmployeeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: 'Data tidak valid.', errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }
    
    const { employeeId } = validation.data;
    if (employeeId !== oldEmployee.employeeId) {
      const existingEmployeeById = await prisma.employee.findUnique({ where: { employeeId } });
      if (existingEmployeeById) {
        return NextResponse.json({ message: 'Employee ID sudah terdaftar.' }, { status: 409 });
      }
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: validation.data,
    });

    return NextResponse.json(updatedEmployee, { status: 200 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server.';
    console.error('Error updating employee:', error);
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}

// DELETE: Mengubah status menjadi INACTIVE (Soft Delete)
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  
  if (session?.user?.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = params;
    const employeeToDelete = await prisma.employee.findUnique({ where: { id } });

    if (!employeeToDelete) {
      return NextResponse.json({ message: 'Karyawan tidak ditemukan.' }, { status: 404 });
    }

    await prisma.employee.update({
      where: { id },
      data: {
        status: 'INACTIVE',
      },
    });
    
    return NextResponse.json({ message: 'Karyawan berhasil di-non-aktifkan.' }, { status: 200 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server.';
    console.error('Error soft deleting employee:', error);
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}