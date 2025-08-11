// app/dashboard/audit-logs/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

// Interface untuk data AuditLog
interface AuditLogData {
  id: string;
  action: string;
  entityType?: string;
  entityId?: string;
  performedByUserId?: string;
  performedByUser?: {
    name?: string;
    email?: string;
  };
  // Tipe JSON yang sudah diparsing
  oldValue?: Record<string, unknown> | null;
  newValue?: Record<string, unknown> | null;
  timestamp: string; // ISO string dari backend
}

// <<< FUNGSI HELPER BARU UNTUK MERENDER JSON OBJECT >>>
const renderJson = (data: Record<string, unknown> | null) => {
    if (!data) return <span>-</span>;
    
    const renderValue = (value: unknown): JSX.Element | string => {
        if (typeof value === 'object' && value !== null) {
            return renderJson(value as Record<string, unknown>);
        }
        return String(value);
    };

    return (
        <ul className="list-disc pl-5">
            {Object.entries(data).map(([key, value]) => (
                <li key={key} className="break-all">
                    <span className="font-bold">{key}:</span> {renderValue(value)}
                </li>
            ))}
        </ul>
    );
};

export default function AuditLogsPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [logs, setLogs] = useState<AuditLogData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAuditLogs = async () => {
      if (sessionStatus === 'loading') return;
      if (!session || session.user?.role !== 'SUPER_ADMIN') {
        setError('Akses ditolak. Hanya Super Admin yang bisa melihat Audit Log.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/audit-logs');
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Gagal mengambil Audit Log.');
        }
        const data: AuditLogData[] = await response.json();
        const formattedLogs = data.map(log => ({
          ...log,
          timestamp: new Date(log.timestamp).toLocaleString('id-ID'),
          // PERUBAHAN KRUSIAL DI SINI: Parsed JSON ke objek
          oldValue: log.oldValue ? log.oldValue : null,
          newValue: log.newValue ? log.newValue : null,
        }));
        setLogs(formattedLogs);
      } catch (error) {
        const errorMessage = (error instanceof Error) ? error.message : 'Terjadi kesalahan tidak diketahui saat mengambil Audit Log.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };
    fetchAuditLogs();
  }, [session, sessionStatus]);


  if (sessionStatus === 'loading' || loading) {
    return <div className="text-center py-10">Loading Audit Log...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-600">Error: {error}</div>;
  }

  if (!session || session.user?.role !== 'SUPER_ADMIN') {
    return <div className="text-center py-10 text-red-600">Akses Ditolak. Anda bukan Super Admin.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Audit Log Sistem</h1>
      <div className="overflow-x-auto bg-white shadow-md rounded-lg">
        {logs.length === 0 ? (
          <p className="p-5 text-gray-600 text-center">Belum ada catatan aktivitas.</p>
        ) : (
          <table className="min-w-full leading-normal">
            <thead>
              <tr>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Waktu
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Aksi
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Oleh User
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Entitas
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Data Lama
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Data Baru
                </th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{log.timestamp}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{log.action}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{log.performedByUser?.name || log.performedByUser?.email || 'N/A'}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{log.entityType} ({log.entityId || '-'})</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm text-gray-900">
                    {/* PERBAIKAN DI SINI: Menggunakan helper function renderJson */}
                    {renderJson(log.oldValue as Record<string, unknown> | null)}
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm text-gray-900">
                    {/* PERBAIKAN DI SINI: Menggunakan helper function renderJson */}
                    {renderJson(log.newValue as Record<string, unknown> | null)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="mt-6 flex justify-center">
        <Link href="/dashboard" className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800">
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}