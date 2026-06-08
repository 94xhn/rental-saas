import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useEffect, useState } from 'react';
import { api } from '../../api';
import type { Room } from '../../types';

const STATUS: Record<string, string> = { VACANT: '可租', RENTED: '已租', MAINTENANCE: '维修' };

export default function Home() {
  const [rooms, setRooms] = useState<Room[]>([]);

  useEffect(() => {
    api.rooms.list().then(setRooms).catch(() => {});
  }, []);

  return (
    <View style={{ padding: '24rpx' }}>
      <Text style={{ fontSize: '36rpx', fontWeight: 'bold' }}>可租房源</Text>
      {rooms.map((r) => (
        <View
          key={r.id}
          style={{ background: '#fff', borderRadius: '16rpx', padding: '24rpx', marginTop: '20rpx' }}
        >
          <Text style={{ fontSize: '32rpx', fontWeight: 'bold', display: 'block' }}>
            {r.building?.name} · {r.roomNo}
          </Text>
          <Text style={{ color: '#1677ff', fontSize: '34rpx' }}>¥{Number(r.baseRent).toFixed(0)}/月</Text>
          <Text style={{ color: '#999', marginLeft: '16rpx' }}>{STATUS[r.status]}</Text>
        </View>
      ))}

      <View
        onClick={() => Taro.navigateTo({ url: '/pages/mine/index' })}
        style={{
          marginTop: '32rpx',
          background: '#1677ff',
          color: '#fff',
          textAlign: 'center',
          padding: '24rpx',
          borderRadius: '48rpx',
        }}
      >
        我的合同 &amp; 账单 →
      </View>
      <View
        onClick={() => Taro.navigateTo({ url: '/pages/repair/index' })}
        style={{
          marginTop: '20rpx',
          background: '#fff',
          color: '#1677ff',
          textAlign: 'center',
          padding: '24rpx',
          borderRadius: '48rpx',
          border: '2rpx solid #1677ff',
        }}
      >
        在线报修
      </View>
    </View>
  );
}
