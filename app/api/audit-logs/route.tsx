// app/api/audit-logs/route.ts
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

const prisma = new PrismaClient();

// GET: Mengambil daftar Audit Log (Hanya Super Admin)
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Unauthorized. Only Super Admins can access audit logs.' }, { status: 401 });
    }

    const logs = await prisma.auditLog.findMany({
      orderBy: { timestamp: 'desc' }, // Urutkan dari yang terbaru
      include: {
        performedByUser: { // Sertakan data user yang melakukan aksi
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(logs, { status: 200 });
  } catch (error) {
    const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan server saat mengambil audit log.';
    console.error('Error fetching audit logs:', error);
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}