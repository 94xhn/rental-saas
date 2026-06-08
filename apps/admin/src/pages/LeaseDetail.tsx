import { Button, Card, Descriptions, Popconfirm, Space, Table, Tag, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Bill } from '../types';
import { BILL_STATUS_LABEL, BILL_TYPE_LABEL, CYCLE_LABEL, money, ymd } from '../utils';

export default function LeaseDetail() {
  const { id = '' } = useParams();
  const qc = useQueryClient();

  const { data: lease, isLoading } = useQuery({
    queryKey: ['lease', id],
    queryFn: () => api.leases.get(id),
    enabled: !!id,
  });

  const pay = useMutation({
    mutationFn: (billId: string) => api.bills.pay(billId),
    onSuccess: () => {
      message.success('收款成功');
      qc.invalidateQueries({ queryKey: ['lease', id] });
    },
    onError: () => message.error('收款失败'),
  });

  const regenerate = useMutation({
    mutationFn: () => api.leases.regenerate(id),
    onSuccess: (r) => {
      message.success(`重算完成，新增 ${r.created} 条（幂等：已存在的不重复出账）`);
      qc.invalidateQueries({ queryKey: ['lease', id] });
    },
  });

  const bills = lease?.bills ?? [];
  const total = bills.reduce((s, b) => s + Number(b.amount), 0);
  const paid = bills.reduce((s, b) => s + Number(b.paidAmount), 0);

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Link to="/leases">← 返回合同列表</Link>

      <Card title="合同信息" loading={isLoading}>
        {lease && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="房源">
              {lease.room?.building?.name} {lease.room?.roomNo}
            </Descriptions.Item>
            <Descriptions.Item label="租客">
              {lease.tenant?.name}（{lease.tenant?.phone}）
            </Descriptions.Item>
            <Descriptions.Item label="租期">
              {ymd(lease.startDate)} ~ {ymd(lease.endDate)}
            </Descriptions.Item>
            <Descriptions.Item label="月租 / 押金">
              {money(lease.monthlyRent)} / {money(lease.deposit)}
            </Descriptions.Item>
            <Descriptions.Item label="付款周期">{CYCLE_LABEL[lease.paymentCycle]}</Descriptions.Item>
            <Descriptions.Item label="应收合计 / 已收">
              {money(total)} / {money(paid)}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Card>

      <Card
        title={`账单（${bills.length} 条）`}
        extra={
          <Popconfirm title="按合同重算账单？已存在的不会重复创建" onConfirm={() => regenerate.mutate()}>
            <Button loading={regenerate.isPending}>重算账单</Button>
          </Popconfirm>
        }
      >
        <Table<Bill>
          rowKey="id"
          dataSource={bills}
          pagination={false}
          columns={[
            { title: '类型', dataIndex: 'type', render: (v: string) => BILL_TYPE_LABEL[v] },
            {
              title: '计费周期',
              render: (_, b) => (b.periodStart ? `${ymd(b.periodStart)} ~ ${ymd(b.periodEnd)}` : '-'),
            },
            { title: '金额', dataIndex: 'amount', render: (v) => money(v) },
            { title: '应缴日', dataIndex: 'dueDate', render: (v) => ymd(v) },
            {
              title: '状态',
              dataIndex: 'status',
              render: (s: string) => {
                const m = BILL_STATUS_LABEL[s];
                return <Tag color={m.color}>{m.text}</Tag>;
              },
            },
            {
              title: '操作',
              render: (_, b) =>
                b.status === 'PAID' ? (
                  '—'
                ) : (
                  <Popconfirm title={`确认收款 ${money(b.amount)}？`} onConfirm={() => pay.mutate(b.id)}>
                    <Button type="link" size="small">
                      收款
                    </Button>
                  </Popconfirm>
                ),
            },
          ]}
        />
      </Card>
    </Space>
  );
}
