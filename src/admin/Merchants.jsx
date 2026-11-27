import { useEffect, useState } from 'react';
import {
  Button,
  Checkbox,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Radio,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  message
} from 'antd';
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { api } from '../lib/api';
import { PageHead } from './common';
import { fmtTime, money } from '../lib/format';

const PERMISSION_OPTIONS = [
  { label: '仪表盘', value: 'dashboard' },
  { label: '商品中心', value: 'products' },
  { label: '商品审核', value: 'audits' },
  { label: '订单售后', value: 'orders' },
  { label: '对账报表', value: 'reports' },
  { label: '模板授权', value: 'templates' },
  { label: '商户权限', value: 'merchants' },
  { label: '系统配置', value: 'config' }
];

function MerchantTab() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api('/admin/merchants');
      setList(res.list);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openModal = (record) => {
    setEditing(record || null);
    setOpen(true);
    setTimeout(() => {
      if (record) {
        form.setFieldsValue({
          ...record,
          settlement: record.settlement || {},
          freight: record.freight || {}
        });
      } else {
        form.resetFields();
        form.setFieldsValue({
          settlement: { cycle: 'T+1', rate: 0.6 },
          freight: { base: 8, freeOver: 99 }
        });
      }
    });
  };

  const submit = async () => {
    try {
      const values = await form.validateFields();
      if (editing) {
        await api(`/admin/merchants/${editing.id}`, { method: 'PUT', body: values });
        message.success('商户信息已更新');
      } else {
        await api('/admin/merchants', { method: 'POST', body: values });
        message.success('商户创建成功');
      }
      setOpen(false);
      load();
    } catch (e) {
      if (e.message) message.error(e.message);
    }
  };

  const toggleStatus = async (record) => {
    try {
      await api(`/admin/merchants/${record.id}/status`, {
        method: 'POST',
        body: { status: record.status === 'active' ? 'disabled' : 'active' }
      });
      message.success(record.status === 'active' ? '商户已停用' : '商户已启用');
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ color: '#8a919f', fontSize: 13 }}>
          维护供应商商户档案，含主体、AppID、结算信息；商户间数据相互隔离
        </span>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={load}>
            刷新
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal(null)}>
            新增商户
          </Button>
        </Space>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={list}
        scroll={{ x: 1250 }}
        columns={[
          {
            title: '商户',
            dataIndex: 'name',
            fixed: 'left',
            width: 190,
            render: (v, r) => (
              <div>
                <div style={{ fontWeight: 600 }}>{v}</div>
                <div style={{ fontSize: 11, color: '#8a919f', fontFamily: 'monospace' }}>{r.appId}</div>
              </div>
            )
          },
          { title: '主体', dataIndex: 'subject', width: 220, ellipsis: true },
          { title: '联系人', dataIndex: 'contact', width: 90 },
          { title: '手机号', dataIndex: 'phone', width: 120 },
          {
            title: '结算信息',
            width: 200,
            render: (_, r) => (
              <span style={{ fontSize: 12, color: '#5c6470' }}>
                {r.settlement?.cycle} · 费率 {r.settlement?.rate}%<br />
                <span style={{ color: '#a8afbd' }}>{r.settlement?.bank || '-'}</span>
              </span>
            )
          },
          { title: '商品数', dataIndex: 'productCount', width: 80, align: 'right' },
          { title: '订单数', dataIndex: 'orderCount', width: 80, align: 'right' },
          {
            title: '销售额',
            dataIndex: 'salesAmount',
            width: 110,
            align: 'right',
            render: (v) => money(v)
          },
          {
            title: '待审',
            dataIndex: 'pendingAudits',
            width: 70,
            align: 'center',
            render: (v) => (v > 0 ? <Tag color="orange">{v}</Tag> : <span style={{ color: '#c6ccd6' }}>0</span>)
          },
          {
            title: '状态',
            dataIndex: 'status',
            width: 90,
            render: (v) => <Tag color={v === 'active' ? 'green' : 'default'}>{v === 'active' ? '营业中' : '已停用'}</Tag>
          },
          {
            title: '操作',
            width: 130,
            fixed: 'right',
            render: (_, r) => (
              <Space size={4}>
                <Button type="link" size="small" onClick={() => openModal(r)}>
                  编辑
                </Button>
                <Popconfirm
                  title={r.status === 'active' ? '停用后该商户前台不可访问，确认？' : '确认启用该商户？'}
                  onConfirm={() => toggleStatus(r)}
                >
                  <Button type="link" size="small" danger={r.status === 'active'}>
                    {r.status === 'active' ? '停用' : '启用'}
                  </Button>
                </Popconfirm>
              </Space>
            )
          }
        ]}
      />

      <Modal
        open={open}
        title={editing ? '编辑商户' : '新增商户'}
        width={640}
        onCancel={() => setOpen(false)}
        onOk={submit}
        okText="保存"
        destroyOnHidden
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="name" label="商户名称" rules={[{ required: true }]}>
              <Input placeholder="如：中兵优选供应链" />
            </Form.Item>
            <Form.Item name="shortName" label="店铺简称">
              <Input placeholder="用于首页展示" />
            </Form.Item>
            <Form.Item name="appId" label="AppID" rules={[{ required: true }]}>
              <Input placeholder="wx0001supplier" disabled={!!editing} />
            </Form.Item>
            <Form.Item name="subject" label="主体名称">
              <Input placeholder="营业执照主体" />
            </Form.Item>
            <Form.Item name="contact" label="联系人">
              <Input />
            </Form.Item>
            <Form.Item name="phone" label="联系电话">
              <Input />
            </Form.Item>
          </div>
          <div style={{ fontWeight: 600, margin: '4px 0 12px' }}>结算信息</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name={['settlement', 'bank']} label="结算银行">
              <Input placeholder="开户行" />
            </Form.Item>
            <Form.Item name={['settlement', 'account']} label="结算账户">
              <Input placeholder="银行卡号" />
            </Form.Item>
            <Form.Item name={['settlement', 'cycle']} label="结算周期">
              <Select options={['T+1', 'T+3', 'T+7'].map((v) => ({ value: v, label: v }))} />
            </Form.Item>
            <Form.Item name={['settlement', 'rate']} label="费率（%）">
              <InputNumber min={0} max={10} step={0.01} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name={['freight', 'base']} label="基础运费（元）">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name={['freight', 'freeOver']} label="包邮门槛（元）">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </>
  );
}

function RoleTab() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api('/admin/roles');
      setList(res.list);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openModal = (record) => {
    setEditing(record || null);
    setOpen(true);
    setTimeout(() => {
      if (record) form.setFieldsValue(record);
      else {
        form.resetFields();
        form.setFieldsValue({ permissions: ['dashboard'], dataScope: 'all' });
      }
    });
  };

  const submit = async () => {
    try {
      const values = await form.validateFields();
      if (editing) {
        await api(`/admin/roles/${editing.id}`, { method: 'PUT', body: values });
        message.success('角色已更新');
      } else {
        await api('/admin/roles', { method: 'POST', body: values });
        message.success('角色已创建');
      }
      setOpen(false);
      load();
    } catch (e) {
      if (e.message) message.error(e.message);
    }
  };

  const remove = async (record) => {
    try {
      await api(`/admin/roles/${record.id}`, { method: 'DELETE' });
      message.success('角色已删除');
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ color: '#8a919f', fontSize: 13 }}>
          按角色配置菜单与数据权限，关键操作记录操作人、时间与内容
        </span>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal(null)}>
          新增角色
        </Button>
      </div>
      <Table
        rowKey="id"
        loading={loading}
        dataSource={list}
        pagination={false}
        columns={[
          {
            title: '角色',
            dataIndex: 'name',
            width: 160,
            render: (v, r) => (
              <span>
                {v} {r.builtIn && <Tag color="blue">内置</Tag>}
              </span>
            )
          },
          { title: '说明', dataIndex: 'desc', ellipsis: true },
          {
            title: '菜单权限',
            dataIndex: 'permissions',
            width: 360,
            render: (v) => (
              <Space size={[4, 4]} wrap>
                {v.includes('*') ? (
                  <Tag color="gold">全部菜单</Tag>
                ) : (
                  v.map((p) => (
                    <Tag key={p}>
                      {PERMISSION_OPTIONS.find((o) => o.value === p)?.label || p}
                    </Tag>
                  ))
                )}
              </Space>
            )
          },
          {
            title: '数据范围',
            dataIndex: 'dataScope',
            width: 110,
            render: (v) => <Tag color={v === 'all' ? 'blue' : 'green'}>{v === 'all' ? '全部数据' : '本商户'}</Tag>
          },
          {
            title: '操作',
            width: 120,
            render: (_, r) => (
              <Space size={4}>
                <Button type="link" size="small" disabled={r.builtIn} onClick={() => openModal(r)}>
                  编辑
                </Button>
                <Popconfirm title="确认删除该角色？" onConfirm={() => remove(r)} disabled={r.builtIn}>
                  <Button type="link" size="small" danger disabled={r.builtIn}>
                    删除
                  </Button>
                </Popconfirm>
              </Space>
            )
          }
        ]}
      />

      <Modal
        open={open}
        title={editing ? '编辑角色' : '新增角色'}
        width={560}
        onCancel={() => setOpen(false)}
        onOk={submit}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item name="name" label="角色名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="desc" label="角色说明">
            <Input />
          </Form.Item>
          <Form.Item name="permissions" label="菜单权限">
            <Checkbox.Group options={PERMISSION_OPTIONS} />
          </Form.Item>
          <Form.Item name="dataScope" label="数据范围">
            <Radio.Group>
              <Radio value="all">全部数据</Radio>
              <Radio value="own">仅本商户数据</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

function LogTab() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [module, setModule] = useState('');
  const [keyword, setKeyword] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ module, keyword });
      const res = await api(`/admin/logs?${qs.toString()}`);
      setList(res.list);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module]);

  return (
    <>
      <Space style={{ marginBottom: 12 }} wrap>
        <Select
          style={{ width: 160 }}
          placeholder="全部模块"
          allowClear
          value={module || undefined}
          onChange={(v) => setModule(v || '')}
          options={['商户与权限', '商品中心', '商品审核', '订单售后', '对账与报表', '系统配置', '模板与授权'].map((v) => ({
            value: v,
            label: v
          }))}
        />
        <Input
          style={{ width: 220 }}
          placeholder="搜索操作人 / 对象 / 内容"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onPressEnter={load}
          prefix={<SearchOutlined />}
        />
        <Button type="primary" onClick={load}>
          查询
        </Button>
        <Button icon={<ReloadOutlined />} onClick={load}>
          刷新
        </Button>
      </Space>
      <Table
        rowKey="id"
        loading={loading}
        dataSource={list}
        pagination={{ pageSize: 10, showSizeChanger: false }}
        columns={[
          { title: '时间', dataIndex: 'time', width: 160, render: (v) => fmtTime(v) },
          { title: '操作人', dataIndex: 'operator', width: 130 },
          { title: '模块', dataIndex: 'module', width: 110, render: (v) => <Tag>{v}</Tag> },
          { title: '操作', dataIndex: 'action', width: 150 },
          { title: '对象', dataIndex: 'target', width: 200, ellipsis: true },
          { title: '内容', dataIndex: 'detail', ellipsis: true },
          { title: 'IP', dataIndex: 'ip', width: 110 }
        ]}
      />
    </>
  );
}

export default function Merchants() {
  return (
    <>
      <PageHead title="商户与权限" desc="多供应商档案、角色菜单与数据权限、关键操作留痕" />
      <Tabs
        defaultActiveKey="merchants"
        items={[
          { key: 'merchants', label: '商户档案', children: <MerchantTab /> },
          { key: 'roles', label: '角色权限', children: <RoleTab /> },
          { key: 'logs', label: '操作日志', children: <LogTab /> }
        ]}
      />
    </>
  );
}
