// lib/audit-log-utils.ts
import { PrismaClient } from '@prisma/client';
import { Prisma } from '@prisma/client';

const prisma = new PrismaClient();

export async function createAuditLog(
    action: string,
    performedByUserId: string | null | undefined,
    entityType: string,
    entityId: string | null | undefined,
    oldValue: Prisma.JsonValue | null = null,
    newValue: Prisma.JsonValue | null = null
) {
    try {
        await prisma.auditLog.create({
            data: {
                action,
                performedByUserId,
                entityType,
                entityId,
                oldValue,
                newValue,
            },
        });
    } catch (error) {
        console.error('Failed to create audit log:', error);
    }
}