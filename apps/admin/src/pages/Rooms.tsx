import { Button, Form, Input, InputNumber, Modal, Select, Table, Tag, message } from 'antd';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { Room } from '../types';
import { money, ROOM_STATUS_LABEL } from '../utils';

export default function Rooms() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const { data, isLoading } = useQuery({ queryKey: ['rooms'], queryFn: api.rooms.list });
  const { data: buildings } = useQuery({ queryKey: ['buildings'], queryFn: api.buildings.list });

  const create = useMutation({
    mutationFn: api.rooms.create,
    onSuccess: () => {
      message.success('房源已创建');
      setOpen(false);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['rooms'] });
    },
    onError: () => message.error('创建失败'),
  });

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={() => setOpen(true)}>
          新建房源
        </Button>
      </div>
      <Table<Room>
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        columns={[
          { title: '楼栋', render: (_, r) => r.building?.name ?? '-' },
          { title: '房号', dataIndex: 'roomNo' },
          { title: '面积(㎡)', dataIndex: 'area', render: (v) => v ?? '-' },
          { title: '标准月租', dataIndex: 'baseRent', render: (v) => money(v) },
          {
            title: '状态',
            dataIndex: 'status',
            render: (s: string) => {
              const m = ROOM_STATUS_LABEL[s];
              return <Tag color={m.color}>{m.text}</Tag>;
            },
          },
        ]}
      />
      <Modal
        title="新建房源"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={create.isPending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={(v) => create.mutate(v)}>
          <Form.Item name="buildingId" label="所属楼栋" rules={[{ required: true }]}>
            <Select
              placeholder="选择楼栋"
              options={buildings?.map((b) => ({ value: b.id, label: b.name }))}
            />
          </Form.Item>
          <Form.Item name="roomNo" label="房号" rules={[{ required: true }]}>
            <Input placeholder="如：301" />
          </Form.Item>
          <Form.Item name="baseRent" label="标准月租" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} addonBefore="¥" />
          </Form.Item>
          <Form.Item name="area" label="面积(㎡)">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
