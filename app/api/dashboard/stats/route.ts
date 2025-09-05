// app/api/dashboard/stats/route.ts
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    // Memastikan hanya user yang login yang bisa mengakses
    if (!session || !session.user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // Menghitung awal dan akhir hari ini untuk filter absensi
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    // Menjalankan semua query database secara bersamaan untuk efisiensi
    const [
      employeeActiveCount,
      employeeInactiveCount,
      todayAttendanceCount,
      onlineUserCount
    ] = await prisma.$transaction([
      prisma.employee.count({ where: { status: 'ACTIVE' } }),
      prisma.employee.count({ where: { status: 'INACTIVE' } }),
      prisma.attendance.count({
        where: {
          date: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      }),
      // Ini adalah pendekatan sederhana untuk 'user online'
      // Menghitung sesi yang belum kedaluwarsa
      prisma.session.count({
        where: {
          expires: {
            gte: new Date(),
          },
        },
      }),
    ]);
    
    // Mengembalikan data dalam format JSON
    return NextResponse.json({
      employeeActiveCount,
      employeeInactiveCount,
      todayAttendanceCount,
      onlineUserCount,
    });

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan saat mengambil data statistik.' },
      { status: 500 }
    );
  }
}