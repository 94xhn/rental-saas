import { Layout, Menu, Typography } from 'antd';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Buildings from './pages/Buildings';
import Rooms from './pages/Rooms';
import Tenants from './pages/Tenants';
import Leases from './pages/Leases';
import LeaseDetail from './pages/LeaseDetail';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/leases', label: <Link to="/leases">合同 &amp; 账单</Link> },
  { key: '/rooms', label: <Link to="/rooms">房源</Link> },
  { key: '/buildings', label: <Link to="/buildings">楼栋</Link> },
  { key: '/tenants', label: <Link to="/tenants">租客</Link> },
];

export default function App() {
  const { pathname } = useLocation();
  const selected = menuItems.find((m) => pathname.startsWith(m.key))?.key ?? '/leases';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="light" width={200}>
        <div style={{ height: 56, display: 'flex', alignItems: 'center', padding: '0 16px' }}>
          <Typography.Title level={5} style={{ margin: 0 }}>
            🏠 公寓租赁 SaaS
          </Typography.Title>
        </div>
        <Menu mode="inline" selectedKeys={[selected]} items={menuItems} />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', paddingInline: 24, borderBottom: '1px solid #f0f0f0' }}>
          <Typography.Text type="secondary">管理端 · MVP</Typography.Text>
        </Header>
        <Content style={{ margin: 24 }}>
          <Routes>
            <Route path="/" element={<Navigate to="/leases" replace />} />
            <Route path="/leases" element={<Leases />} />
            <Route path="/leases/:id" element={<LeaseDetail />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/buildings" element={<Buildings />} />
            <Route path="/tenants" element={<Tenants />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}
