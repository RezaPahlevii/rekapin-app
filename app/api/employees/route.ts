// app/api/employees/route.ts
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { createAuditLog } from '@/app/lib/audit-log-utils';

const prisma = new PrismaClient();

// GET: Mengambil daftar semua karyawan (hanya SUPER_ADMIN/ADMIN/OWNER)
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    if (session.user?.role !== 'ADMIN' && session.user?.role !== 'OWNER' && session.user?.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ message: 'Forbidden: Insufficient role' }, { status: 403 });
    }

    const employees = await prisma.employee.findMany({
      orderBy: { name: 'asc' },
    });

    const formattedEmployees = employees.map(emp => ({
        ...emp,
        hireDate: emp.hireDate ? emp.hireDate.toISOString() : null,
    }));

    return NextResponse.json(formattedEmployees, { status: 200 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server saat mengambil daftar karyawan.';
    console.error('Error fetching employees list:', error);
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}

// POST: Menambahkan karyawan baru (hanya SUPER_ADMIN)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const performedByUserId = session?.user?.id;

  try {
    if (!session || session.user?.role !== 'SUPER_ADMIN') {
      await createAuditLog('UNAUTHORIZED_CREATE_EMPLOYEE', performedByUserId, 'Employee', null, null, null);
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { name, email, employeeId, position, hireDate, address, phoneNumber, maritalStatus, identityCard, idBadge, certificate, passbook } = await req.json();

    if (!name || !email || !employeeId || !position || !hireDate || !address || 
        !phoneNumber || !maritalStatus || !identityCard || !idBadge || !certificate || !passbook) {
      const payloadData = { name, email, employeeId, position, hireDate, address, phoneNumber, maritalStatus, identityCard, idBadge, certificate, passbook };
      await createAuditLog('FAILED_CREATE_EMPLOYEE_INVALID_DATA', performedByUserId, 'Employee', null, null, payloadData);
      return NextResponse.json({ message: 'Semua field wajib diisi.' }, { status: 400 });
    }

    const parsedHireDate = new Date(hireDate);
    if (isNaN(parsedHireDate.getTime())) {
        return NextResponse.json({ message: 'Format Hire Date tidak valid.' }, { status: 400 });
    }

    const existingEmployee = await prisma.employee.findUnique({ where: { email }, });
    if (existingEmployee) {
      await createAuditLog('FAILED_CREATE_EMPLOYEE_DUPLICATE_EMAIL', performedByUserId, 'Employee', existingEmployee.id, { email: existingEmployee.email }, { email });
      return NextResponse.json({ message: 'Email karyawan sudah terdaftar.' }, { status: 409 });
    }
    
    const existingEmployeeById = await prisma.employee.findUnique({ where: { employeeId }, });
    if (existingEmployeeById) {
        await createAuditLog('FAILED_CREATE_EMPLOYEE_DUPLICATE_EMPLOYEE_ID', performedByUserId, 'Employee', existingEmployeeById.id, { employeeId: existingEmployeeById.employeeId }, { employeeId });
        return NextResponse.json({ message: 'Employee ID sudah terdaftar.' }, { status: 409 });
    }

    const newEmployee = await prisma.employee.create({
      data: {
        name, email, employeeId, position, hireDate: parsedHireDate,
        address, phoneNumber, maritalStatus, identityCard, idBadge, certificate, passbook,
        status: 'ACTIVE',
      },
    });

    const logNewEmployee = { ...newEmployee };
    logNewEmployee.identityCard = '[File Data]';
    logNewEmployee.idBadge = '[File Data]';
    logNewEmployee.certificate = '[File Data]';
    logNewEmployee.passbook = '[File Data]';
    
    await createAuditLog('CREATE_EMPLOYEE_SUCCESS', performedByUserId, 'Employee', newEmployee.id, null, logNewEmployee);
    return NextResponse.json(newEmployee, { status: 201 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server saat menambahkan karyawan.';
    console.error('Error adding employee:', error);
    await createAuditLog('CREATE_EMPLOYEE_FAILED_SERVER_ERROR', performedByUserId, 'Employee', null, null, { message: errorMessage });
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}