import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Form, Input, message } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { api, setToken } from '../lib/api';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await api('/auth/login', { method: 'POST', body: values });
      setToken('admin', res.token);
      message.success(`欢迎回来，${res.profile.name}`);
      navigate('/admin/dashboard', { replace: true });
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  const fill = (username, password) => {
    form.setFieldsValue({ username, password });
  };

  return (
    <div className="admin-login">
      <div
        className="admin-login-bg-orb"
        style={{ width: 360, height: 360, background: '#1677ff', left: '8%', top: '10%' }}
      />
      <div
        className="admin-login-bg-orb"
        style={{ width: 300, height: 300, background: '#52c41a', right: '6%', bottom: '8%' }}
      />
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <div className="admin-login-logo">供</div>
          <div>
            <h2>供应商小程序管理后台</h2>
            <p>平台超管 · 多商户 · 双支付链路</p>
          </div>
        </div>

        <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ username: 'admin', password: 'admin123' }}>
          <Form.Item name="username" rules={[{ required: true, message: '请输入账号' }]}>
            <Input size="large" prefix={<UserOutlined />} placeholder="账号" autoComplete="username" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password size="large" prefix={<LockOutlined />} placeholder="密码" autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={loading} style={{ marginTop: 6 }}>
            登录管理后台
          </Button>
        </Form>

        <div className="admin-demo-accounts">
          <div style={{ fontWeight: 600, color: '#3b414d', marginBottom: 4 }}>演示账号</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>平台超管：admin / admin123</span>
            <Button size="small" type="link" onClick={() => fill('admin', 'admin123')}>
              填入
            </Button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>供应商运营：supplier01 / 123456</span>
            <Button size="small" type="link" onClick={() => fill('supplier01', '123456')}>
              填入
            </Button>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Button type="link" size="small" onClick={() => navigate('/')}>
            返回 H5 商城
          </Button>
        </div>
      </div>
    </div>
  );
}
