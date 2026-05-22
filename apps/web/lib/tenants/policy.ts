import type { Tenant, TenantPolicy } from "./types"

export const DEFAULT_POLICY: TenantPolicy = {
  pauseCapDays: 90,
  cancellationFeePercent: 10,
  swapLockHours: 24,
}

export function getPolicy(tenant: Tenant): TenantPolicy {
  return { ...DEFAULT_POLICY, ...tenant.policy }
}
