// app/api/attendance/route.ts
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

const prisma = new PrismaClient();

// --- Fungsi Helper untuk Perhitungan Jam ---
// Ini sudah ada dan tidak berubah
const JAM_KERJA_WAJIB = 7.5;
function calculateHours(
  timeInMorning: Date,
  timeOutNoon: Date,
  timeInAfternoon: Date,
  timeOutEvening: Date
) {
  const morningDuration = timeOutNoon.getTime() - timeInMorning.getTime();
  const afternoonDuration = timeOutEvening.getTime() - timeInAfternoon.getTime();
  const totalHoursWorked = (morningDuration + afternoonDuration) / (1000 * 60 * 60);
  let actualHoursWorked = totalHoursWorked;
  let overtimeHours = 0;
  if (totalHoursWorked > JAM_KERJA_WAJIB) {
    actualHoursWorked = JAM_KERJA_WAJIB;
    overtimeHours = totalHoursWorked - JAM_KERJA_WAJIB;
  }
  return { actualHoursWorked: parseFloat(actualHoursWorked.toFixed(2)), overtimeHours: parseFloat(overtimeHours.toFixed(2)) };
}

// --- API Route GET (Mengambil Daftar Absensi) ---
// PASTIKAN 'export' ADA PADA FUNGSI INI
export async function GET(req: Request) { // <<< PERHATIKAN: 'export async function GET'
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const attendanceList = await prisma.attendance.findMany({
      orderBy: {
        date: 'desc',
      },
      include: { // Pastikan ini 'employee' sesuai model terbaru Anda
        employee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Mapping 'employee' ke 'user' untuk kompatibilitas frontend jika diperlukan
    const formattedAttendanceList = attendanceList.map(att => ({
        ...att,
        user: att.employee, // Mapping employee ke user untuk frontend table
        employee: undefined // Hapus properti employee dari response jika tidak diperlukan di frontend
    }));

    return NextResponse.json(formattedAttendanceList, { status: 200 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server saat mengambil daftar absensi.';
    console.error('Error fetching attendance list:', error);
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}

// --- API Route POST (Menambahkan Catatan Absensi Baru) ---
// PASTIKAN 'export' ADA PADA FUNGSI INI
export async function POST(req: Request) { // <<< PERHATIKAN: 'export async function POST'
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user?.role !== 'ADMIN' && session.user?.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const {
      employeeId,
      date,
      timeInMorning,
      timeOutNoon,
      timeInAfternoon,
      timeOutEvening,
    } = await req.json();

    if (!employeeId || !date || !timeInMorning || !timeOutNoon || !timeInAfternoon || !timeOutEvening) {
      return NextResponse.json({ message: 'Semua field jam dan data karyawan wajib diisi.' }, { status: 400 });
    }

    const fullDate = new Date(date + 'T00:00:00Z');
    const parseTime = (dateStr: string, timeStr: string) => new Date(`${dateStr}T${timeStr}:00`);

    const timeInMorningDate = parseTime(date, timeInMorning);
    const timeOutNoonDate = parseTime(date, timeOutNoon);
    const timeInAfternoonDate = parseTime(date, timeInAfternoon);
    const timeOutEveningDate = parseTime(date, timeOutEvening);

    if (timeInMorningDate >= timeOutNoonDate ||
        timeInAfternoonDate >= timeOutEveningDate ||
        timeOutNoonDate >= timeInAfternoonDate) {
      return NextResponse.json({ message: 'Logika jam tidak valid: Jam masuk harus sebelum jam keluar, dan durasi istirahat harus benar.' }, { status: 400 });
    }

    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId: employeeId,
          date: fullDate,
        },
      },
    });

    if (existingAttendance) {
      return NextResponse.json({ message: 'Absensi untuk karyawan dan tanggal ini sudah ada.' }, { status: 409 });
    }

    const { actualHoursWorked, overtimeHours } = calculateHours(
      timeInMorningDate,
      timeOutNoonDate,
      timeInAfternoonDate,
      timeOutEveningDate
    );

    const newAttendance = await prisma.attendance.create({
      data: {
        employeeId: employeeId,
        date: fullDate,
        timeInMorning: timeInMorningDate,
        timeOutNoon: timeOutNoonDate,
        timeInAfternoon: timeInAfternoonDate,
        timeOutEvening: timeOutEveningDate,
        actualHoursWorked: actualHoursWorked,
        overtimeHours: overtimeHours,
      },
    });

    return NextResponse.json(newAttendance, { status: 201 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server.';
    console.error('Error adding attendance:', error);
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}