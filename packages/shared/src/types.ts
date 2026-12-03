export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type PreflightStatus = "passed" | "blocked" | "warning";

export interface PreflightResult {
  status: PreflightStatus;
  httpStatus: number | null;
  checkedUrl: string;
  method: HttpMethod;
  reason: string;
  checkedAt: string;
}

export interface EndpointRecord {
  slug: string;
  endpointId: `0x${string}`;
  name: string;
  description: string;
  creator: `0x${string}`;
  originUrl: string;
  method: HttpMethod;
  /** Secret sent to creator origin as `x-arcgate-secret` in Edge Proxy Mode */
  originSecret: string;
  /** Raw USDC units (6 decimals), e.g. 10000 = $0.01 */
  pricePerCallUsdc: string;
  active: boolean;
  mode: "edge_proxy" | "direct";
  preflight: PreflightResult;
  createdAt: string;
  /** Optional JSON Schema for MCP tool inputs */
  inputSchema?: Record<string, unknown>;
}

export interface SessionMandate {
  sessionId: `0x${string}`;
  endpointSlug: string;
  endpointId: `0x${string}`;
  buyer: `0x${string}`;
  /** Raw USDC units (6 decimals) */
  maxSpendUsdc: string;
  spentUsdc: string;
  callsCount: number;
  expiresAt: number; // unix seconds
  closed: boolean;
  subKey: string; // scoped JWT
  onChainTxHash?: `0x${string}`;
  createdAt: string;
}

export interface SessionJwtPayload {
  iss: "arcgate";
  sub: `0x${string}`; // buyer address
  sid: `0x${string}`; // sessionId
  eid: `0x${string}`; // endpointId
  slug: string;
  max: string; // maxSpendUsdc (raw 6-dec)
  exp: number; // unix seconds
  iat: number; // unix seconds
}

export interface CallReceipt {
  id: string;
  sessionId: `0x${string}`;
  endpointSlug: string;
  requestHash: `0x${string}`;
  status: number;
  billable: boolean;
  costUsdc: string;
  timestamp: string;
  signature: string;
  settlementTxHash?: `0x${string}`;
  source: "http_proxy" | "mcp_tool";
}

export interface X402Challenge {
  scheme: "arcgate-vault-v1";
  network: "arc-testnet";
  chainId: 5042002;
  vaultAddress: `0x${string}`;
  asset: `0x${string}`;
  endpointId: `0x${string}`;
  endpointSlug: string;
  pricePerCallUsdc: string;
  reason: string;
}

export interface SpendVoucher {
  sessionId: `0x${string}`;
  cumulativeAmount: bigint;
  nonce: bigint;
}

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    pricePerCallUsdc: string;
    endpointSlug: string;
    vaultAddress: `0x${string}`;
  };
}
