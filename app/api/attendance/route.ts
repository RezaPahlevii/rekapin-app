import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { calculateHours } from '@/app/lib/attendance-utils';

const prisma = new PrismaClient();

// GET: Mengambil Daftar Absensi
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const attendanceList = await prisma.attendance.findMany({
      orderBy: { date: 'desc' },
      include: {
        employee: {
          select: { id: true, name: true },
        },
      },
    });
    
    const formattedAttendanceList = attendanceList.map(att => ({
      ...att,
      user: att.employee,
      employee: undefined,
    }));

    return NextResponse.json(formattedAttendanceList);
  } catch (error) {
    console.error('Error fetching attendance list:', error);
    return NextResponse.json({ message: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}

// POST: Menambahkan Catatan Absensi Baru
export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== 'SUPER_ADMIN' && session?.user?.role !== 'ADMIN') {
        return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    try {
        const body = await req.json();
        const { employeeId, date, timeInMorning, timeOutNoon, timeInAfternoon, timeOutEvening } = body;

        // Validasi input dasar
        if (!employeeId || !date || !timeInMorning || !timeOutNoon || !timeInAfternoon || !timeOutEvening) {
            return NextResponse.json({ message: 'Semua field wajib diisi.' }, { status: 400 });
        }
        
        // Gabungkan tanggal dan waktu menjadi objek Date JavaScript
        const parseDateTime = (timeStr: string) => new Date(`${date}T${timeStr}:00`);

        const timeInMorningDate = parseDateTime(timeInMorning);
        const timeOutNoonDate = parseDateTime(timeOutNoon);
        const timeInAfternoonDate = parseDateTime(timeInAfternoon);
        const timeOutEveningDate = parseDateTime(timeOutEvening);

        const calculated = calculateHours(
            timeInMorningDate,
            timeOutNoonDate,
            timeInAfternoonDate,
            timeOutEveningDate
        );

        const newAttendance = await prisma.attendance.create({
            data: {
                employeeId,
                date: new Date(date),
                timeInMorning: timeInMorningDate,
                timeOutNoon: timeOutNoonDate,
                timeInAfternoon: timeInAfternoonDate,
                timeOutEvening: timeOutEveningDate,
                actualHoursWorked: calculated.actualHoursWorked,
                overtimeHours: calculated.overtimeHours,
            },
        });
        return NextResponse.json(newAttendance, { status: 201 });
    } catch (error) {
        console.error('Error creating attendance:', error);
        // Cek jika error karena duplikasi (karyawan sudah ada absensi di tanggal tsb)
        if (error instanceof Error && 'code' in error && (error as any).code === 'P2002') {
            return NextResponse.json({ message: 'Karyawan ini sudah memiliki data absensi pada tanggal tersebut.' }, { status: 409 });
        }
        return NextResponse.json({ message: 'Gagal membuat absensi' }, { status: 500 });
    }
}