/**
 * Tamper-evident audit log. Every entry stores a hash of its own content plus the previous entry's
 * hash, so editing or removing an entry inside the chain is detectable. Removing the newest entries
 * is not detectable from the table alone: record the head hash somewhere external for that.
 * Set AUDIT_CHAIN_SECRET so someone with database access cannot recompute the hashes.
 */
import { createHash, createHmac } from "crypto";

export const GENESIS = "genesis";

export interface ChainRow {
  organizationId: string;
  userId?: string | null;
  userRole?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadataJson?: string | null;
  diffJson?: string | null;
  detailsJson?: string | null;
  ipAddress?: string | null;
  createdAt?: Date;
  seq?: number | null;
  prevHash?: string | null;
  hash?: string | null;
  actorId?: string | null;
}

export function chainHash(row: ChainRow): string {
  const content = JSON.stringify([
    row.organizationId, row.seq, row.prevHash, row.actorId ?? null, row.userRole ?? null, row.action,
    row.resourceType, row.resourceId ?? null, row.metadataJson ?? null, row.diffJson ?? null,
    row.detailsJson ?? null, row.ipAddress ?? null, new Date(row.createdAt as Date).toISOString(),
  ]);
  const secret = process.env.AUDIT_CHAIN_SECRET;
  return (secret ? createHmac("sha256", secret) : createHash("sha256")).update(content).digest("hex");
}

/** `rows` must be the organization's chained entries, oldest first. */
export function verifyChain(rows: ChainRow[]): { isValid: boolean; brokenAtSeq: number | null } {
  let prevHash = GENESIS;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.seq !== i + 1 || row.prevHash !== prevHash || row.hash !== chainHash(row)) {
      return { isValid: false, brokenAtSeq: i + 1 };
    }
    prevHash = row.hash;
  }
  return { isValid: true, brokenAtSeq: null };
}

type ChainModel = {
  create: (args: { data: ChainRow }) => Promise<unknown>;
  findMany: (args: unknown) => Promise<ChainRow[]>;
};

const queues = new Map<string, Promise<unknown>>();

/** Wraps auditLog.create so every write, from any route, joins the chain. */
export function withAuditChain<T extends object>(model: T): T {
  const source = model as unknown as ChainModel;

  async function append(args: { data: ChainRow }) {
    for (let attempt = 1; ; attempt++) {
      const [head] = await source.findMany({
        where: { organizationId: args.data.organizationId, seq: { not: null } },
        orderBy: { seq: "desc" },
        take: 1,
      });
      const data: ChainRow = {
        ...args.data,
        actorId: args.data.userId ?? null,
        createdAt: new Date(),
        seq: (head?.seq ?? 0) + 1,
        prevHash: head?.hash ?? GENESIS,
      };
      data.hash = chainHash(data);
      try {
        return await source.create({ data });
      } catch (error) {
        // Another server instance took this position: read the new head and try again.
        if ((error as { code?: string }).code !== "P2002" || attempt >= 5) throw error;
      }
    }
  }

  function create(args: { data: ChainRow }) {
    const key = args.data.organizationId;
    const next = (queues.get(key) ?? Promise.resolve()).catch(() => {}).then(() => append(args));
    queues.set(key, next);
    return next;
  }

  return new Proxy(model, {
    get: (target, prop) => (prop === "create" ? create : Reflect.get(target, prop)),
  });
}
