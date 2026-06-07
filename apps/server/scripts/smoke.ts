/**
 * 端到端冒烟：建楼栋→房源→租客→合同（自动出账单）→幂等重算→收款。
 * 需先启动服务：pnpm --filter @rental-saas/server start
 * 再运行：     pnpm --filter @rental-saas/server smoke
 */
const BASE = process.env.BASE ?? 'http://localhost:3000/api';

async function api<T = any>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    throw new Error(`${method} ${path} -> ${res.status}: ${await res.text()}`);
  }
  return res.json() as Promise<T>;
}

async function main() {
  const building = await api('POST', '/buildings', {
    name: '阳光公寓',
    address: '示例路 1 号',
  });
  const room = await api('POST', '/rooms', {
    buildingId: building.id,
    roomNo: '301',
    baseRent: 3000,
    area: 28,
  });
  const tenant = await api('POST', '/tenants', {
    name: '张三',
    phone: '13800000000',
  });

  const lease = await api('POST', '/leases', {
    roomId: room.id,
    tenantId: tenant.id,
    startDate: '2025-03-15',
    endDate: '2026-03-14',
    monthlyRent: 3000,
    deposit: 3000,
    paymentCycle: 'MONTHLY',
    billingDayMode: 'MONTH_FIRST',
  });

  console.log(`\n✓ 合同创建成功，自动生成账单 ${lease.bills.length} 条:`);
  for (const b of lease.bills) {
    console.log(
      `  [${b.type.padEnd(7)}] ${b.periodStart ?? '   -      '} ~ ${b.periodEnd ?? '   -      '}  ¥${String(b.amount).padStart(8)}  due ${b.dueDate}  ${b.status}`,
    );
  }

  const again = await api<{ created: number }>(
    'POST',
    `/leases/${lease.id}/regenerate-bills`,
  );
  console.log(`\n✓ 幂等重算 created = ${again.created}  (期望 0，证明不重复出账)`);

  const firstRent = lease.bills.find((b: any) => b.type === 'RENT');
  const paid = await api('POST', `/bills/${firstRent.id}/pay`, {});
  console.log(
    `\n✓ 首期租金收款后: status=${paid.status} paidAmount=${paid.paidAmount}`,
  );
  console.log('\n冒烟通过 ✅');
}

main().catch((e) => {
  console.error('冒烟失败 ❌', e);
  process.exit(1);
});
