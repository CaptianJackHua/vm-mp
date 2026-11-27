import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Input,
  InputNumber,
  Modal,
  Radio,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  message
} from 'antd';
import { PlusOutlined, ReloadOutlined, RollbackOutlined } from '@ant-design/icons';
import { api } from '../lib/api';
import { PageHead } from './common';
import { fmtTime } from '../lib/format';

const CHANNELS = [
  { value: 'zhongbing', label: '中兵收银' },
  { value: 'wxpay', label: '微信支付' }
];

export default function SystemConfig() {
  const [config, setConfig] = useState(null);
  const [merchants, setMerchants] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snapshot, setSnapshot] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api('/admin/config');
      setConfig(res.config);
      setMerchants(res.merchants);
      setLogs(res.logs);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (patch, summary) => {
    try {
      await api('/admin/config', { method: 'PUT', body: { config: patch, summary } });
      message.success('配置已保存，变更已留痕');
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  const rollback = (record) => {
    Modal.confirm({
      title: '确认回滚该配置？',
      content: `将恢复至变更前状态：${record.summary}`,
      okText: '回滚',
      onOk: async () => {
        try {
          await api(`/admin/config/rollback/${record.id}`, { method: 'POST' });
          message.success('配置已回滚');
          load();
        } catch (e) {
          message.error(e.message);
        }
      }
    });
  };

  if (loading || !config) {
    return (
      <div style={{ padding: 80, textAlign: 'center' }}>
        <span>加载配置中…</span>
      </div>
    );
  }

  const update = (key, value) => setConfig((prev) => ({ ...prev, [key]: value }));
  const updateSync = (key, value) =>
    setConfig((prev) => ({ ...prev, syncStrategy: { ...prev.syncStrategy, [key]: value } }));

  const merchantName = (id) => merchants.find((m) => m.id === id)?.name || id;

  const toggleMerchantPay = (merchantId, on) => {
    const apply = () => {
      const next = { ...config.merchantPaySwitch, [merchantId]: on };
      setConfig((prev) => ({ ...prev, merchantPaySwitch: next }));
      save({ merchantPaySwitch: next }, `商户支付链路：${merchantName(merchantId)} ${on ? '开启' : '关闭'}中兵收银`);
    };
    if (!on) {
      Modal.confirm({
        title: '关闭中兵收银链路',
        content: `关闭后「${merchantName(merchantId)}」将只能使用自有微信支付，确认继续？`,
        okText: '确认关闭',
        onOk: apply
      });
    } else {
      apply();
    }
  };

  const chainTab = (
    <>
      <Card size="small" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 600 }}>全局中兵收银链路</div>
            <div style={{ fontSize: 12, color: '#8a919f', marginTop: 4 }}>
              关闭后全平台仅保留各供应商自有微信支付通道
            </div>
          </div>
          <Switch
            checked={config.zbPayEnabled}
            onChange={(v) => {
              setConfig((prev) => ({ ...prev, zbPayEnabled: v }));
              save({ zbPayEnabled: v }, `全局中兵收银链路${v ? '开启' : '关闭'}`);
            }}
          />
        </div>
      </Card>

      <Table
        size="small"
        rowKey="id"
        pagination={false}
        dataSource={merchants}
        columns={[
          { title: '商户', dataIndex: 'name' },
          { title: '商户 ID', dataIndex: 'id', width: 120, render: (v) => <span style={{ fontFamily: 'monospace' }}>{v}</span> },
          {
            title: '中兵收银',
            width: 140,
            render: (_, r) => (
              <Switch
                size="small"
                checked={config.merchantPaySwitch[r.id] !== false}
                disabled={!config.zbPayEnabled}
                onChange={(v) => toggleMerchantPay(r.id, v)}
              />
            )
          },
          {
            title: '微信支付',
            width: 140,
            render: () => <Tag color="green">供应商自有通道</Tag>
          },
          {
            title: '当前生效链路',
            width: 200,
            render: (_, r) =>
              !config.zbPayEnabled || config.merchantPaySwitch[r.id] === false ? (
                <Tag color="green">微信支付</Tag>
              ) : (
                <Tag color="blue">中兵收银（优先）</Tag>
              )
          }
        ]}
      />
    </>
  );

  const syncTab = (
    <>
      <Card size="small">
        <Row gutter={[24, 20]}>
          <Col xs={24} md={12}>
            <div style={{ fontWeight: 600, marginBottom: 10 }}>同步模式</div>
            <Radio.Group
              value={config.syncStrategy.mode}
              onChange={(e) => updateSync('mode', e.target.value)}
            >
              <Radio value="incremental">增量拉取（推荐）</Radio>
              <Radio value="full">全量拉取</Radio>
            </Radio.Group>
            <div style={{ fontSize: 12, color: '#8a919f', marginTop: 10, lineHeight: 1.8 }}>
              增量拉取按商品更新时间同步，仅拉取变更字段；全量拉取用于数据修复与初始化。
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div style={{ fontWeight: 600, marginBottom: 10 }}>推送接收</div>
            <Space>
              <Switch
                checked={config.syncStrategy.pushEnabled}
                onChange={(v) => updateSync('pushEnabled', v)}
              />
              <span style={{ fontSize: 13 }}>接收中兵商品变更推送</span>
            </Space>
            <div style={{ fontWeight: 600, margin: '16px 0 8px' }}>定时全量校验</div>
            <Space>
              <Switch
                checked={config.syncStrategy.fullSyncEnabled}
                onChange={(v) => updateSync('fullSyncEnabled', v)}
              />
              <span style={{ fontSize: 13 }}>每日执行全量校验</span>
            </Space>
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 13, marginBottom: 6 }}>增量拉取 Cron 表达式</div>
              <Input
                value={config.syncStrategy.pullCron}
                onChange={(e) => updateSync('pullCron', e.target.value)}
                style={{ width: 200, fontFamily: 'monospace' }}
              />
              <span style={{ fontSize: 12, color: '#8a919f', marginLeft: 10 }}>
                当前：每 2 小时执行一次
              </span>
            </div>
          </Col>
        </Row>
        <div style={{ borderTop: '1px solid #f0f0f0', marginTop: 20, paddingTop: 14, fontSize: 12, color: '#8a919f' }}>
          最近全量同步：{fmtTime(config.syncStrategy.lastFullSyncAt)}
        </div>
        <Button
          type="primary"
          style={{ marginTop: 16 }}
          onClick={() => save({ syncStrategy: config.syncStrategy }, '更新商品同步策略')}
        >
          保存同步策略
        </Button>
      </Card>
    </>
  );

  const mappingTab = (
    <Card size="small">
      <Table
        size="small"
        rowKey="id"
        pagination={false}
        dataSource={config.fieldMapping}
        columns={[
          {
            title: '中兵字段',
            dataIndex: 'zbField',
            render: (v, r) => (
              <Input
                value={v}
                onChange={(e) =>
                  update(
                    'fieldMapping',
                    config.fieldMapping.map((x) => (x.id === r.id ? { ...x, zbField: e.target.value } : x))
                  )
                }
              />
            )
          },
          {
            title: '本地字段',
            dataIndex: 'localField',
            render: (v, r) => (
              <Input
                value={v}
                onChange={(e) =>
                  update(
                    'fieldMapping',
                    config.fieldMapping.map((x) => (x.id === r.id ? { ...x, localField: e.target.value } : x))
                  )
                }
              />
            )
          },
          {
            title: '类型',
            dataIndex: 'type',
            width: 130,
            render: (v, r) => (
              <Select
                value={v}
                style={{ width: '100%' }}
                onChange={(val) =>
                  update(
                    'fieldMapping',
                    config.fieldMapping.map((x) => (x.id === r.id ? { ...x, type: val } : x))
                  )
                }
                options={['string', 'number', 'array', 'boolean'].map((t) => ({ value: t, label: t }))}
              />
            )
          },
          {
            title: '必填',
            dataIndex: 'required',
            width: 80,
            render: (v, r) => (
              <Switch
                size="small"
                checked={v}
                onChange={(val) =>
                  update(
                    'fieldMapping',
                    config.fieldMapping.map((x) => (x.id === r.id ? { ...x, required: val } : x))
                  )
                }
              />
            )
          },
          {
            title: '操作',
            width: 80,
            render: (_, r) => (
              <Button
                type="link"
                danger
                size="small"
                onClick={() => update('fieldMapping', config.fieldMapping.filter((x) => x.id !== r.id))}
              >
                删除
              </Button>
            )
          }
        ]}
      />
      <Space style={{ marginTop: 14 }}>
        <Button
          icon={<PlusOutlined />}
          onClick={() =>
            update('fieldMapping', [
              ...config.fieldMapping,
              { id: `fm_${Date.now()}`, zbField: '', localField: '', type: 'string', required: false }
            ])
          }
        >
          新增映射
        </Button>
        <Button type="primary" onClick={() => save({ fieldMapping: config.fieldMapping }, '更新商品字段映射')}>
          保存字段映射
        </Button>
      </Space>
    </Card>
  );

  const routingTab = (
    <Card size="small">
      <Table
        size="small"
        rowKey={(r) => `${r.merchantId}-${r.channel}`}
        pagination={false}
        dataSource={config.paymentRouting}
        columns={[
          {
            title: '商户',
            dataIndex: 'merchantId',
            render: (v, r) => (
              <Select
                value={v}
                style={{ width: 180 }}
                onChange={(val) =>
                  update(
                    'paymentRouting',
                    config.paymentRouting.map((x) =>
                      x.merchantId === r.merchantId && x.channel === r.channel ? { ...x, merchantId: val } : x
                    )
                  )
                }
                options={merchants.map((m) => ({ value: m.id, label: m.name }))}
              />
            )
          },
          {
            title: '支付通道',
            dataIndex: 'channel',
            width: 160,
            render: (v, r) => (
              <Select
                value={v}
                style={{ width: '100%' }}
                onChange={(val) =>
                  update(
                    'paymentRouting',
                    config.paymentRouting.map((x) =>
                      x.merchantId === r.merchantId && x.channel === r.channel ? { ...x, channel: val } : x
                    )
                  )
                }
                options={CHANNELS}
              />
            )
          },
          {
            title: '优先级',
            dataIndex: 'priority',
            width: 120,
            render: (v, r) => (
              <InputNumber
                min={1}
                value={v}
                onChange={(val) =>
                  update(
                    'paymentRouting',
                    config.paymentRouting.map((x) =>
                      x.merchantId === r.merchantId && x.channel === r.channel ? { ...x, priority: val } : x
                    )
                  )
                }
              />
            )
          },
          {
            title: '启用',
            dataIndex: 'enabled',
            width: 90,
            render: (v, r) => (
              <Switch
                size="small"
                checked={v}
                onChange={(val) =>
                  update(
                    'paymentRouting',
                    config.paymentRouting.map((x) =>
                      x.merchantId === r.merchantId && x.channel === r.channel ? { ...x, enabled: val } : x
                    )
                  )
                }
              />
            )
          },
          {
            title: '操作',
            width: 80,
            render: (_, r) => (
              <Button
                type="link"
                danger
                size="small"
                onClick={() =>
                  update(
                    'paymentRouting',
                    config.paymentRouting.filter(
                      (x) => !(x.merchantId === r.merchantId && x.channel === r.channel)
                    )
                  )
                }
              >
                删除
              </Button>
            )
          }
        ]}
      />
      <Space style={{ marginTop: 14 }}>
        <Button
          icon={<PlusOutlined />}
          onClick={() =>
            update('paymentRouting', [
              ...config.paymentRouting,
              { merchantId: merchants[0]?.id || 'm1', channel: 'zhongbing', priority: 1, enabled: true }
            ])
          }
        >
          新增路由
        </Button>
        <Button type="primary" onClick={() => save({ paymentRouting: config.paymentRouting }, '更新支付路由配置')}>
          保存支付路由
        </Button>
      </Space>
    </Card>
  );

  const alertTab = (
    <Card size="small">
      <Table
        size="small"
        rowKey="id"
        pagination={false}
        dataSource={config.alertReceivers}
        columns={[
          { title: '姓名', dataIndex: 'name', width: 120 },
          { title: '手机号', dataIndex: 'phone', width: 150 },
          { title: '邮箱', dataIndex: 'email' },
          {
            title: '通知方式',
            dataIndex: 'channel',
            width: 130,
            render: (v, r) => (
              <Select
                value={v}
                style={{ width: 100 }}
                onChange={(val) =>
                  update(
                    'alertReceivers',
                    config.alertReceivers.map((x) => (x.id === r.id ? { ...x, channel: val } : x))
                  )
                }
                options={['短信', '邮件', '企业微信'].map((c) => ({ value: c, label: c }))}
              />
            )
          },
          {
            title: '操作',
            width: 80,
            render: (_, r) => (
              <Button
                type="link"
                danger
                size="small"
                onClick={() => update('alertReceivers', config.alertReceivers.filter((x) => x.id !== r.id))}
              >
                移除
              </Button>
            )
          }
        ]}
      />
      <Space style={{ marginTop: 14 }}>
        <Button
          icon={<PlusOutlined />}
          onClick={() =>
            update('alertReceivers', [
              ...config.alertReceivers,
              { id: `ar_${Date.now()}`, name: '新接收人', phone: '', email: '', channel: '短信' }
            ])
          }
        >
          新增接收人
        </Button>
        <Button type="primary" onClick={() => save({ alertReceivers: config.alertReceivers }, '更新告警接收人')}>
          保存接收人
        </Button>
      </Space>
      <div style={{ fontSize: 12, color: '#8a919f', marginTop: 12 }}>
        对账差异、商品同步失败、审核超时等告警将推送给以上接收人。
      </div>
    </Card>
  );

  const logsTab = (
    <Card size="small">
      <Table
        size="small"
        rowKey="id"
        pagination={{ pageSize: 10, showSizeChanger: false }}
        dataSource={logs}
        columns={[
          { title: '时间', dataIndex: 'time', width: 160, render: (v) => fmtTime(v) },
          { title: '模块', dataIndex: 'module', width: 120, render: (v) => <Tag>{v}</Tag> },
          { title: '操作人', dataIndex: 'operator', width: 110 },
          { title: '变更内容', dataIndex: 'summary' },
          {
            title: '操作',
            width: 180,
            render: (_, r) => (
              <Space size={2}>
                <Button type="link" size="small" onClick={() => setSnapshot(r)}>
                  查看快照
                </Button>
                <Button type="link" size="small" icon={<RollbackOutlined />} onClick={() => rollback(r)}>
                  回滚
                </Button>
              </Space>
            )
          }
        ]}
      />
      <Modal
        open={!!snapshot}
        title="配置变更快照"
        footer={null}
        width={720}
        onCancel={() => setSnapshot(null)}
      >
        {snapshot && (
          <>
            <div style={{ fontSize: 13, marginBottom: 10 }}>{snapshot.summary}</div>
            <Row gutter={12}>
              <Col span={12}>
                <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 12 }}>变更前</div>
                <pre style={{ background: '#f7f9fc', padding: 12, borderRadius: 8, maxHeight: 300, overflow: 'auto', fontSize: 11 }}>
                  {JSON.stringify(snapshot.before, null, 2)}
                </pre>
              </Col>
              <Col span={12}>
                <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 12 }}>变更后</div>
                <pre style={{ background: '#f7f9fc', padding: 12, borderRadius: 8, maxHeight: 300, overflow: 'auto', fontSize: 11 }}>
                  {JSON.stringify(snapshot.after, null, 2)}
                </pre>
              </Col>
            </Row>
          </>
        )}
      </Modal>
    </Card>
  );

  return (
    <>
      <PageHead
        title="系统配置"
        desc="全局 / 单商户链路开关、商品同步策略、字段映射、支付路由与告警接收人，变更留痕可回滚"
        extra={
          <Button icon={<ReloadOutlined />} onClick={load}>
            刷新
          </Button>
        }
      />
      <Tabs
        items={[
          { key: 'chain', label: '链路开关', children: chainTab },
          { key: 'sync', label: '同步策略', children: syncTab },
          { key: 'mapping', label: '字段映射', children: mappingTab },
          { key: 'routing', label: '支付路由', children: routingTab },
          { key: 'alert', label: '告警接收人', children: alertTab },
          { key: 'logs', label: '变更留痕', children: logsTab }
        ]}
      />
    </>
  );
}
