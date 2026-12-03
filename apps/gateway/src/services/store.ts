import { keccak256, toBytes } from "viem";
import type {
  CallReceipt,
  EndpointRecord,
  SessionMandate,
} from "@arcgate/shared";

export class ArcGateStore {
  private endpoints = new Map<string, EndpointRecord>();
  private sessions = new Map<string, SessionMandate>();
  private receipts: CallReceipt[] = [];

  upsertEndpoint(record: EndpointRecord): EndpointRecord {
    this.endpoints.set(record.slug, record);
    return record;
  }

  getEndpoint(slug: string): EndpointRecord | undefined {
    return this.endpoints.get(slug);
  }

  listEndpoints(): EndpointRecord[] {
    return Array.from(this.endpoints.values());
  }

  upsertSession(mandate: SessionMandate): SessionMandate {
    this.sessions.set(mandate.sessionId.toLowerCase(), mandate);
    return mandate;
  }

  getSession(sessionId: string): SessionMandate | undefined {
    return this.sessions.get(sessionId.toLowerCase());
  }

  listSessions(): SessionMandate[] {
    return Array.from(this.sessions.values());
  }

  addReceipt(receipt: CallReceipt): CallReceipt {
    this.receipts.unshift(receipt);
    if (this.receipts.length > 500) {
      this.receipts.pop();
    }
    return receipt;
  }

  listReceipts(sessionId?: string): CallReceipt[] {
    if (!sessionId) return [...this.receipts];
    const target = sessionId.toLowerCase();
    return this.receipts.filter((r) => r.sessionId.toLowerCase() === target);
  }

  /**
   * Atomically reserve & charge `amountUsdc` from a session if within cap.
   * Returns `{ ok: true, remainingUsdc }` or `{ ok: false, remainingUsdc }`.
   */
  chargeSession(
    sessionId: string,
    amountUsdc: bigint
  ): { ok: boolean; remainingUsdc: bigint } {
    const s = this.getSession(sessionId);
    if (!s || s.closed) {
      return { ok: false, remainingUsdc: 0n };
    }
    const max = BigInt(s.maxSpendUsdc);
    const spent = BigInt(s.spentUsdc);
    const remaining = max - spent;
    if (amountUsdc > remaining) {
      return { ok: false, remainingUsdc: remaining };
    }
    const newSpent = spent + amountUsdc;
    s.spentUsdc = newSpent.toString();
    s.callsCount += 1;
    return { ok: true, remainingUsdc: max - newSpent };
  }

  closeSession(sessionId: string): {
    session?: SessionMandate;
    unspentUsdc: bigint;
  } {
    const s = this.getSession(sessionId);
    if (!s) return { unspentUsdc: 0n };
    const unspent = BigInt(s.maxSpendUsdc) - BigInt(s.spentUsdc);
    s.closed = true;
    return { session: s, unspentUsdc: unspent };
  }
}

export function deriveEndpointId(slug: string): `0x${string}` {
  return keccak256(toBytes(`arcgate:endpoint:${slug}`));
}
