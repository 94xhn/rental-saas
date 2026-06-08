import { View, Text, Input, Textarea, Button, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useEffect, useState } from 'react';
import { api } from '../../api';
import type { Lease } from '../../types';

export default function Repair() {
  const [leases, setLeases] = useState<Lease[]>([]);
  const [idx, setIdx] = useState(0);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  useEffect(() => {
    api.leases.list().then(setLeases).catch(() => {});
  }, []);

  const options = leases.map((l) => `${l.room?.building?.name || ''} ${l.room?.roomNo || ''}`);

  const submit = async () => {
    const l = leases[idx];
    if (!l || !l.room || !l.tenant) {
      Taro.showToast({ title: '暂无可报修的合同', icon: 'none' });
      return;
    }
    if (!title) {
      Taro.showToast({ title: '请填写报修标题', icon: 'none' });
      return;
    }
    await api.repairs.create({
      roomId: l.room.id,
      tenantId: l.tenant.id,
      title,
      description: desc,
    });
    Taro.showToast({ title: '报修已提交', icon: 'success' });
    setTitle('');
    setDesc('');
  };

  return (
    <View style={{ padding: '24rpx' }}>
      <Text style={{ fontSize: '36rpx', fontWeight: 'bold' }}>在线报修</Text>
      <View style={{ background: '#fff', borderRadius: '16rpx', padding: '24rpx', marginTop: '20rpx' }}>
        <Text style={{ color: '#666', fontSize: '26rpx' }}>报修房源</Text>
        <Picker
          mode="selector"
          range={options}
          value={idx}
          onChange={(e) => setIdx(Number(e.detail.value))}
        >
          <View style={{ padding: '16rpx 0', fontSize: '30rpx' }}>{options[idx] || '（无合同）'}</View>
        </Picker>
        <Input
          style={{ marginTop: '16rpx', border: '1rpx solid #eee', borderRadius: '8rpx', padding: '16rpx' }}
          placeholder="报修标题，如：热水器不出热水"
          value={title}
          onInput={(e) => setTitle(e.detail.value)}
        />
        <Textarea
          style={{
            marginTop: '16rpx',
            border: '1rpx solid #eee',
            borderRadius: '8rpx',
            padding: '16rpx',
            width: 'auto',
          }}
          placeholder="详细描述（可选）"
          value={desc}
          onInput={(e) => setDesc(e.detail.value)}
        />
        <Button type="primary" style={{ marginTop: '24rpx' }} onClick={submit}>
          提交报修
        </Button>
      </View>
    </View>
  );
}
