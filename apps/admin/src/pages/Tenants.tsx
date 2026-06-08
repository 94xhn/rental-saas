import { Button, Form, Input, Modal, Table, message } from 'antd';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { Tenant } from '../types';

export default function Tenants() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const { data, isLoading } = useQuery({ queryKey: ['tenants'], queryFn: api.tenants.list });

  const create = useMutation({
    mutationFn: api.tenants.create,
    onSuccess: () => {
      message.success('租客已创建');
      setOpen(false);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['tenants'] });
    },
    onError: () => message.error('创建失败'),
  });

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={() => setOpen(true)}>
          新建租客
        </Button>
      </div>
      <Table<Tenant>
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        columns={[
          { title: '姓名', dataIndex: 'name' },
          { title: '电话', dataIndex: 'phone' },
          { title: '身份证', dataIndex: 'idCardNo', render: (v) => v || '-' },
        ]}
      />
      <Modal
        title="新建租客"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={create.isPending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={(v) => create.mutate(v)}>
          <Form.Item name="name" label="姓名" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="电话" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="idCardNo" label="身份证号">
            <Input placeholder="可选" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
