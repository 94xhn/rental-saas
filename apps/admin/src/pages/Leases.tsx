import { Button, DatePicker, Form, InputNumber, Modal, Select, Table, Tag, message } from 'antd';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { api } from '../api/client';
import type { Lease } from '../types';
import { CYCLE_LABEL, money, ymd } from '../utils';

const { RangePicker } = DatePicker;

export default function Leases() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const { data, isLoading } = useQuery({ queryKey: ['leases'], queryFn: api.leases.list });
  const { data: rooms } = useQuery({ queryKey: ['rooms'], queryFn: api.rooms.list });
  const { data: tenants } = useQuery({ queryKey: ['tenants'], queryFn: api.tenants.list });

  const create = useMutation({
    mutationFn: api.leases.create,
    onSuccess: (lease) => {
      message.success(`合同已创建，自动生成 ${lease.bills?.length ?? 0} 条账单`);
      setOpen(false);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['leases'] });
      navigate(`/leases/${lease.id}`);
    },
    onError: () => message.error('创建失败'),
  });

  const onFinish = (v: {
    roomId: string;
    tenantId: string;
    range: [dayjs.Dayjs, dayjs.Dayjs];
    monthlyRent: number;
    deposit: number;
    paymentCycle: string;
    billingDayMode: string;
  }) => {
    create.mutate({
      roomId: v.roomId,
      tenantId: v.tenantId,
      startDate: v.range[0].format('YYYY-MM-DD'),
      endDate: v.range[1].format('YYYY-MM-DD'),
      monthlyRent: v.monthlyRent,
      deposit: v.deposit,
      paymentCycle: v.paymentCycle,
      billingDayMode: v.billingDayMode,
    });
  };

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={() => setOpen(true)}>
          新建合同
        </Button>
      </div>
      <Table<Lease>
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        columns={[
          { title: '房源', render: (_, r) => `${r.room?.building?.name ?? ''} ${r.room?.roomNo ?? ''}` },
          { title: '租客', render: (_, r) => r.tenant?.name ?? '-' },
          { title: '租期', render: (_, r) => `${ymd(r.startDate)} ~ ${ymd(r.endDate)}` },
          { title: '月租', dataIndex: 'monthlyRent', render: (v) => money(v) },
          { title: '付款周期', dataIndex: 'paymentCycle', render: (v: string) => <Tag>{CYCLE_LABEL[v]}</Tag> },
          { title: '操作', render: (_, r) => <Link to={`/leases/${r.id}`}>查看账单</Link> },
        ]}
      />
      <Modal
        title="新建合同"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={create.isPending}
        width={560}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ paymentCycle: 'MONTHLY', billingDayMode: 'MONTH_FIRST' }}
        >
          <Form.Item name="roomId" label="房源" rules={[{ required: true }]}>
            <Select
              placeholder="选择房源"
              options={rooms?.map((r) => ({
                value: r.id,
                label: `${r.building?.name ?? ''} ${r.roomNo}`,
              }))}
            />
          </Form.Item>
          <Form.Item name="tenantId" label="租客" rules={[{ required: true }]}>
            <Select
              placeholder="选择租客"
              options={tenants?.map((t) => ({ value: t.id, label: `${t.name}（${t.phone}）` }))}
            />
          </Form.Item>
          <Form.Item name="range" label="租期" rules={[{ required: true }]}>
            <RangePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="monthlyRent" label="月租金" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} addonBefore="¥" />
          </Form.Item>
          <Form.Item name="deposit" label="押金" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} addonBefore="¥" />
          </Form.Item>
          <Form.Item name="paymentCycle" label="付款周期" rules={[{ required: true }]}>
            <Select
              options={Object.entries(CYCLE_LABEL).map(([value, label]) => ({ value, label }))}
            />
          </Form.Item>
          <Form.Item name="billingDayMode" label="账单日对齐" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'MONTH_FIRST', label: '按自然月（首末期按天比例）' },
                { value: 'LEASE_START', label: '按起租日（整周期）' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
