// app/api/employees/[id]/route.ts
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { createAuditLog } from '@/app/lib/audit-log-utils';

const prisma = new PrismaClient();

// GET: Mengambil detail karyawan (hanya SUPER_ADMIN/ADMIN/OWNER)
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    if (session.user?.role !== 'ADMIN' && session.user?.role !== 'OWNER' && session.user?.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ message: 'Forbidden: Insufficient role' }, { status: 403 });
    }

    const { id } = params;
    const employee = await prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      return NextResponse.json({ message: 'Karyawan tidak ditemukan.' }, { status: 404 });
    }
    
    const formattedEmployee = {
        ...employee,
        hireDate: employee.hireDate ? new Date(employee.hireDate).toISOString().split('T')[0] : null,
    };

    return NextResponse.json(formattedEmployee, { status: 200 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server saat mengambil detail karyawan.';
    console.error('Error fetching employee:', error);
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}

// PUT: Mengupdate karyawan (hanya SUPER_ADMIN)
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const performedByUserId = session?.user?.id;

  try {
    if (!session || session.user?.role !== 'SUPER_ADMIN') {
      await createAuditLog('UNAUTHORIZED_UPDATE_EMPLOYEE', performedByUserId, 'Employee', params.id, null, null);
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const oldEmployee = await prisma.employee.findUnique({ where: { id } });
    if (!oldEmployee) {
        return NextResponse.json({ message: 'Karyawan tidak ditemukan untuk diupdate.' }, { status: 404 });
    }

    const { name, email, employeeId, position, hireDate, address, phoneNumber, maritalStatus,
        identityCard, idBadge, certificate, passbook, status } = await req.json();

    if (!name || !email || !employeeId || !position || !hireDate || !address || 
        !phoneNumber || !maritalStatus || !identityCard || !idBadge || !certificate || !passbook || !status) { 
      await createAuditLog('FAILED_UPDATE_EMPLOYEE_INVALID_DATA', performedByUserId, 'Employee', id, oldEmployee, { name, email, employeeId, position, hireDate, address, phoneNumber, maritalStatus, identityCard, idBadge, certificate, passbook, status });
      return NextResponse.json({ message: 'Semua field wajib diisi.' }, { status: 400 });
    }

    const parsedHireDate = new Date(hireDate);
    if (isNaN(parsedHireDate.getTime())) {
        return NextResponse.json({ message: 'Format Hire Date tidak valid.' }, { status: 400 });
    }

    if (email !== oldEmployee.email) {
        const existingEmail = await prisma.employee.findUnique({ where: { email } });
        if (existingEmail && existingEmail.id !== id) {
            await createAuditLog('FAILED_UPDATE_EMPLOYEE_DUPLICATE_EMAIL', performedByUserId, 'Employee', id, oldEmployee, { email });
            return NextResponse.json({ message: 'Email karyawan sudah terdaftar.' }, { status: 409 });
        }
    }
    if (employeeId !== oldEmployee.employeeId) {
        const existingEmployeeId = await prisma.employee.findUnique({ where: { employeeId } });
        if (existingEmployeeId && existingEmployeeId.id !== id) {
            await createAuditLog('FAILED_UPDATE_EMPLOYEE_DUPLICATE_EMPLOYEE_ID', performedByUserId, 'Employee', id, oldEmployee, { employeeId });
            return NextResponse.json({ message: 'Employee ID sudah terdaftar.' }, { status: 409 });
        }
    }


    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: {
        name, email, employeeId, position, hireDate: parsedHireDate,
        address, phoneNumber, maritalStatus, identityCard, idBadge, certificate, passbook, status,
      },
    });

    const logOldEmployee = { ...oldEmployee };
    logOldEmployee.hireDate = oldEmployee.hireDate.toISOString();
    logOldEmployee.createdAt = oldEmployee.createdAt.toISOString();
    logOldEmployee.updatedAt = oldEmployee.updatedAt.toISOString();
    logOldEmployee.identityCard = oldEmployee.identityCard ? '[File Data]' : '-';
    logOldEmployee.idBadge = oldEmployee.idBadge ? '[File Data]' : '-';
    logOldEmployee.certificate = oldEmployee.certificate ? '[File Data]' : '-';
    logOldEmployee.passbook = oldEmployee.passbook ? '[File Data]' : '-';

    const logUpdatedEmployee = { ...updatedEmployee };
    logUpdatedEmployee.hireDate = updatedEmployee.hireDate.toISOString();
    logUpdatedEmployee.createdAt = updatedEmployee.createdAt.toISOString();
    logUpdatedEmployee.updatedAt = updatedEmployee.updatedAt.toISOString();
    logUpdatedEmployee.identityCard = updatedEmployee.identityCard ? '[File Data]' : '-';
    logUpdatedEmployee.idBadge = updatedEmployee.idBadge ? '[File Data]' : '-';
    logUpdatedEmployee.certificate = updatedEmployee.certificate ? '[File Data]' : '-';
    logUpdatedEmployee.passbook = updatedEmployee.passbook ? '[File Data]' : '-';

    await createAuditLog('UPDATE_EMPLOYEE_SUCCESS', performedByUserId, 'Employee', updatedEmployee.id, logOldEmployee, logUpdatedEmployee);
    return NextResponse.json(updatedEmployee, { status: 200 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server saat mengupdate karyawan.';
    console.error('Error updating employee:', error);
    await createAuditLog('UPDATE_EMPLOYEE_FAILED_SERVER_ERROR', performedByUserId, 'Employee', params.id, null, { message: errorMessage });
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}

// DELETE: Mengubah status menjadi INACTIVE/BLACKLIST (Soft Delete)
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const performedByUserId = session?.user?.id;

  try {
    if (!session || session.user?.role !== 'SUPER_ADMIN') {
      await createAuditLog('UNAUTHORIZED_DELETE_EMPLOYEE', performedByUserId, 'Employee', params.id, null, null);
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const employeeToDelete = await prisma.employee.findUnique({ where: { id } });
    if (!employeeToDelete) {
        return NextResponse.json({ message: 'Karyawan tidak ditemukan.' }, { status: 404 });
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: {
        status: 'INACTIVE',
      },
    });

    const logEmployeeBeforeDelete = { ...employeeToDelete };
    logEmployeeBeforeDelete.hireDate = employeeToDelete.hireDate.toISOString();
    logEmployeeBeforeDelete.createdAt = employeeToDelete.createdAt.toISOString();
    logEmployeeBeforeDelete.updatedAt = employeeToDelete.updatedAt.toISOString();
    logEmployeeBeforeDelete.identityCard = employeeToDelete.identityCard ? '[File Data]' : '-';
    logEmployeeBeforeDelete.idBadge = employeeToDelete.idBadge ? '[File Data]' : '-';
    logEmployeeBeforeDelete.certificate = employeeToDelete.certificate ? '[File Data]' : '-';
    logEmployeeBeforeDelete.passbook = employeeToDelete.passbook ? '[File Data]' : '-';

    const logUpdatedEmployee = { ...updatedEmployee };
    logUpdatedEmployee.hireDate = updatedEmployee.hireDate.toISOString();
    logUpdatedEmployee.createdAt = updatedEmployee.createdAt.toISOString();
    logUpdatedEmployee.updatedAt = updatedEmployee.updatedAt.toISOString();
    logUpdatedEmployee.identityCard = updatedEmployee.identityCard ? '[File Data]' : '-';
    logUpdatedEmployee.idBadge = updatedEmployee.idBadge ? '[File Data]' : '-';
    logUpdatedEmployee.certificate = updatedEmployee.certificate ? '[File Data]' : '-';
    logUpdatedEmployee.passbook = updatedEmployee.passbook ? '[File Data]' : '-';

    await createAuditLog('SOFT_DELETE_EMPLOYEE_SUCCESS', performedByUserId, 'Employee', updatedEmployee.id, logEmployeeBeforeDelete, logUpdatedEmployee);
    return NextResponse.json({ message: 'Karyawan berhasil di-non-aktifkan.' }, { status: 200 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server saat menghapus karyawan.';
    console.error('Error deleting employee:', error);
    await createAuditLog('UPDATE_EMPLOYEE_FAILED_SERVER_ERROR', performedByUserId, 'Employee', params.id, null, { message: errorMessage });
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}