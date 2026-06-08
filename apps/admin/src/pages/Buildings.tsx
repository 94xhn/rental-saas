import { Button, Form, Input, Modal, Table, message } from 'antd';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { Building } from '../types';

export default function Buildings() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const { data, isLoading } = useQuery({ queryKey: ['buildings'], queryFn: api.buildings.list });

  const create = useMutation({
    mutationFn: api.buildings.create,
    onSuccess: () => {
      message.success('楼栋已创建');
      setOpen(false);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['buildings'] });
    },
    onError: () => message.error('创建失败'),
  });

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={() => setOpen(true)}>
          新建楼栋
        </Button>
      </div>
      <Table<Building>
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        columns={[
          { title: '名称', dataIndex: 'name' },
          { title: '地址', dataIndex: 'address', render: (v) => v || '-' },
          { title: '房源数', render: (_, r) => r._count?.rooms ?? 0 },
        ]}
      />
      <Modal
        title="新建楼栋"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={create.isPending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={(v) => create.mutate(v)}>
          <Form.Item name="name" label="名称" rules={[{ required: true, message: '请输入楼栋名称' }]}>
            <Input placeholder="如：阳光公寓" />
          </Form.Item>
          <Form.Item name="address" label="地址">
            <Input placeholder="可选" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
