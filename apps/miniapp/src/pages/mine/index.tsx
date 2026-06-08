import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api';
import type { Lease } from '../../types';

const BILL_TYPE: Record<string, string> = {
  RENT: '租金',
  DEPOSIT: '押金',
  UTILITY: '水电',
  LATE_FEE: '滞纳金',
};

export default function Mine() {
  const [leases, setLeases] = useState<Lease[]>([]);

  const load = useCallback(() => {
    api.leases.list().then(setLeases).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sign = async (id: string) => {
    await api.leases.sign(id);
    Taro.showToast({ title: '签约成功', icon: 'success' });
    load();
  };

  const pay = async (id: string) => {
    await api.bills.pay(id);
    Taro.showToast({ title: '支付成功', icon: 'success' });
    load();
  };

  return (
    <View style={{ padding: '24rpx' }}>
      <Text style={{ fontSize: '36rpx', fontWeight: 'bold' }}>我的合同</Text>
      {leases.map((l) => (
        <View
          key={l.id}
          style={{ background: '#fff', borderRadius: '16rpx', padding: '24rpx', marginTop: '20rpx' }}
        >
          <Text style={{ fontSize: '32rpx', fontWeight: 'bold', display: 'block' }}>
            {l.room?.building?.name} {l.room?.roomNo}
          </Text>
          <Text style={{ color: '#666', display: 'block', fontSize: '26rpx' }}>
            {l.startDate?.slice(0, 10)} ~ {l.endDate?.slice(0, 10)} · 月租 ¥{Number(l.monthlyRent).toFixed(0)}
          </Text>
          <Text style={{ color: l.status === 'ACTIVE' ? '#52c41a' : '#faad14', fontSize: '26rpx' }}>
            {l.status === 'ACTIVE' ? '● 已生效' : '● 待签约'}
          </Text>
          {l.status === 'PENDING_SIGN' && (
            <Button size="mini" type="primary" style={{ marginTop: '12rpx' }} onClick={() => sign(l.id)}>
              在线签约
            </Button>
          )}
          <View style={{ marginTop: '16rpx', borderTop: '1rpx solid #eee', paddingTop: '12rpx' }}>
            {(l.bills || []).map((b) => (
              <View
                key={b.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8rpx 0',
                }}
              >
                <Text style={{ fontSize: '26rpx', color: '#333' }}>
                  {BILL_TYPE[b.type]} {b.periodStart ? b.periodStart.slice(5, 10) : ''}
                </Text>
                <Text style={{ fontSize: '26rpx' }}>¥{Number(b.amount).toFixed(2)}</Text>
                {b.status === 'PAID' ? (
                  <Text style={{ color: '#52c41a', fontSize: '26rpx' }}>已缴</Text>
                ) : (
                  <Text style={{ color: '#1677ff', fontSize: '26rpx' }} onClick={() => pay(b.id)}>
                    去支付
                  </Text>
                )}
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
