import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
// Import fungsi terpusat
import { calculateHours } from '@/app/lib/attendance-utils';

const prisma = new PrismaClient();

// GET: Mengambil satu data absensi (untuk halaman edit)
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = params;
    const attendance = await prisma.attendance.findUnique({
      where: { id },
    });

    if (!attendance) {
      return NextResponse.json({ message: 'Catatan absensi tidak ditemukan' }, { status: 404 });
    }
    return NextResponse.json(attendance);
  } catch (error) {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}

// PUT: Mengupdate satu data absensi
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'SUPER_ADMIN' && session?.user?.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  try {
    const { id } = params;
    const body = await req.json();
    const { date, timeInMorning, timeOutNoon, timeInAfternoon, timeOutEvening } = body;

    const calculated = calculateHours(
        new Date(timeInMorning),
        new Date(timeOutNoon),
        new Date(timeInAfternoon),
        new Date(timeOutEvening)
    );

    const updatedAttendance = await prisma.attendance.update({
      where: { id },
      data: {
        date: new Date(date),
        timeInMorning: new Date(timeInMorning),
        timeOutNoon: new Date(timeOutNoon),
        timeInAfternoon: new Date(timeInAfternoon),
        timeOutEvening: new Date(timeOutEvening),
        actualHoursWorked: calculated.actualHoursWorked,
        overtimeHours: calculated.overtimeHours,
      },
    });

    return NextResponse.json(updatedAttendance);
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mengupdate absensi' }, { status: 500 });
  }
}

// DELETE: Menghapus satu data absensi
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'SUPER_ADMIN' && session?.user?.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  try {
    const { id } = params;
    await prisma.attendance.delete({
      where: { id },
    });
    return NextResponse.json({ message: 'Absensi berhasil dihapus' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal menghapus absensi' }, { status: 500 });
  }
}