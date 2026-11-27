import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  message
} from 'antd';
import { AccountBookOutlined, ReloadOutlined, ThunderboltOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { api } from '../lib/api';
import { useAdmin } from './AdminLayout';
import { PageHead, StatCard } from './common';
import { fmtTime, money } from '../lib/format';

export default function Reconciliation() {
  const { isSuper } = useAdmin();
  const [date, setDate] = useState(dayjs());
  const [status, setStatus] = useState('');
  const [merchantId, setMerchantId] = useState('');
  const [merchants, setMerchants] = useState([]);
  const [list, setList] = useState([]);
  const [summary, setSummary] = useState({ orderAmount: 0, payAmount: 0, diff: 0, diffCount: 0 });
  const [loading, setLoading] = useState(true);
  const [assign, setAssign] = useState({ open: false, record: null, assignee: '', note: '' });

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        date: date.format('YYYY-MM-DD'),
        status,
        merchantId
      });
      const res = await api(`/admin/reconciliation?${qs.toString()}`);
      setList(res.list);
      setSummary(res.summary);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, status, merchantId]);

  useEffect(() => {
    if (isSuper) {
      api('/admin/merchants')
        .then((res) => setMerchants(res.list))
        .catch(() => {});
    }
  }, [isSuper]);

  const generate = async () => {
    try {
      await api('/admin/reconciliation/generate', {
        method: 'POST',
        body: { date: date.format('YYYY-MM-DD') }
      });
      message.success('对账单已生成');
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  const submitAssign = async () => {
    if (!assign.assignee.trim()) {
      message.warning('请填写处理人');
      return;
    }
    try {
      await api(`/admin/reconciliation/${assign.record.id}/assign`, {
        method: 'POST',
        body: { assignee: assign.assignee, note: assign.note }
      });
      message.success('差异工单已指派');
      setAssign({ open: false, record: null, assignee: '', note: '' });
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  const resolve = async (record) => {
    try {
      await api(`/admin/reconciliation/${record.id}/resolve`, {
        method: 'POST',
        body: { note: '已核对渠道流水，差异已处理' }
      });
      message.success('差异工单已关闭');
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  return (
    <>
      <PageHead
        title="对账管理"
        desc="按日生成支付账单与订单流水对账结果，差异自动生成工单并指派处理人"
        extra={
          <Space>
            <DatePicker value={date} onChange={(v) => v && setDate(v)} allowClear={false} />
            <Button icon={<ThunderboltOutlined />} type="primary" onClick={generate}>
              生成该日账单
            </Button>
            <Button icon={<ReloadOutlined />} onClick={load}>
              刷新
            </Button>
          </Space>
        }
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} md={6}>
          <StatCard title="订单流水金额" value={money(summary.orderAmount)} icon={<AccountBookOutlined />} color="#1677ff" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard title="支付账单金额" value={money(summary.payAmount)} icon={<AccountBookOutlined />} color="#52c41a" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard title="差异金额" value={money(summary.diff)} icon="!" color="#f5222d" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard title="差异记录" value={summary.diffCount} suffix="条" icon="⚠" color="#fa8c16" />
        </Col>
      </Row>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            allowClear
            placeholder="全部状态"
            style={{ width: 140 }}
            value={status || undefined}
            onChange={(v) => setStatus(v || '')}
            options={[
              { value: 'matched', label: '账实一致' },
              { value: 'diff', label: '存在差异' }
            ]}
          />
          {isSuper && (
            <Select
              allowClear
              placeholder="全部商户"
              style={{ width: 180 }}
              value={merchantId || undefined}
              onChange={(v) => setMerchantId(v || '')}
              options={merchants.map((m) => ({ value: m.id, label: m.name }))}
            />
          )}
          <Button onClick={load}>查询</Button>
          <span style={{ fontSize: 12, color: '#8a919f' }}>
            对账日期：{date.format('YYYY-MM-DD')} · 账单生成后自动比对差异
          </span>
        </Space>
      </Card>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={list}
        scroll={{ x: 1150 }}
        pagination={{ pageSize: 12, showSizeChanger: false }}
        columns={[
          { title: '对账日期', dataIndex: 'date', width: 110 },
          { title: '商户', dataIndex: 'merchantName', width: 120 },
          {
            title: '支付通道',
            dataIndex: 'channel',
            width: 100,
            render: (v) => <Tag color={v === 'zhongbing' ? 'blue' : 'green'}>{v === 'zhongbing' ? '中兵收银' : '微信支付'}</Tag>
          },
          { title: '订单数', dataIndex: 'orderCount', width: 80, align: 'right' },
          { title: '订单流水', dataIndex: 'orderAmount', width: 120, align: 'right', render: (v) => money(v) },
          { title: '账单金额', dataIndex: 'payAmount', width: 120, align: 'right', render: (v) => money(v) },
          {
            title: '差异',
            dataIndex: 'diff',
            width: 110,
            align: 'right',
            render: (v) =>
              v === 0 ? (
                <span style={{ color: '#52c41a' }}>0.00</span>
              ) : (
                <b style={{ color: '#f5222d' }}>{v > 0 ? '+' : ''}{Number(v).toFixed(2)}</b>
              )
          },
          {
            title: '对账结果',
            dataIndex: 'status',
            width: 110,
            render: (v) => <Tag color={v === 'diff' ? 'red' : 'green'}>{v === 'diff' ? '存在差异' : '账实一致'}</Tag>
          },
          {
            title: '差异工单',
            width: 210,
            render: (_, r) =>
              r.ticket ? (
                <div style={{ fontSize: 12 }}>
                  <div>
                    处理人：{r.ticket.assignee || '未指派'}
                    <Tag style={{ marginLeft: 6 }} color={r.ticket.status === 'closed' ? 'green' : r.ticket.status === 'processing' ? 'blue' : 'orange'}>
                      {r.ticket.status === 'closed' ? '已关闭' : r.ticket.status === 'processing' ? '处理中' : '待处理'}
                    </Tag>
                  </div>
                  {r.ticket.note && <div style={{ color: '#a8afbd', fontSize: 11 }}>{r.ticket.note}</div>}
                </div>
              ) : (
                <span style={{ color: '#c6ccd6' }}>-</span>
              )
          },
          {
            title: '操作',
            width: 180,
            fixed: 'right',
            render: (_, r) =>
              r.status === 'diff' ? (
                <Space size={2}>
                  <Button
                    type="link"
                    size="small"
                    onClick={() =>
                      setAssign({
                        open: true,
                        record: r,
                        assignee: r.ticket?.assignee || '',
                        note: r.ticket?.note || ''
                      })
                    }
                  >
                    {r.ticket?.assignee ? '重新指派' : '指派'}
                  </Button>
                  {r.ticket?.status !== 'closed' && (
                    <Button type="link" size="small" onClick={() => resolve(r)}>
                      关闭工单
                    </Button>
                  )}
                </Space>
              ) : (
                <span style={{ color: '#c6ccd6', fontSize: 12 }}>无需处理</span>
              )
          }
        ]}
      />

      <div style={{ fontSize: 12, color: '#8a919f', marginTop: 12 }}>
        对账规则：每日 02:10 自动生成前一日账单；订单流水与支付账单不一致时自动创建差异工单，并推送告警接收人。
      </div>

      <Modal
        open={assign.open}
        title="指派差异工单"
        okText="确认指派"
        onCancel={() => setAssign({ open: false, record: null, assignee: '', note: '' })}
        onOk={submitAssign}
      >
        {assign.record && (
          <div style={{ background: '#f7f9fc', borderRadius: 8, padding: 12, marginBottom: 14, fontSize: 13 }}>
            {assign.record.date} · {assign.record.merchantName} · {assign.record.channel === 'zhongbing' ? '中兵收银' : '微信支付'}
            <div style={{ color: '#f5222d', marginTop: 4 }}>
              差异金额 {Number(assign.record.diff).toFixed(2)} 元
            </div>
          </div>
        )}
        <div style={{ marginBottom: 6, fontSize: 13 }}>处理人</div>
        <Select
          style={{ width: '100%', marginBottom: 12 }}
          placeholder="选择处理人"
          value={assign.assignee || undefined}
          onChange={(v) => setAssign((prev) => ({ ...prev, assignee: v }))}
          options={['陈敏', '刘洋', '王强', '财务组'].map((v) => ({ value: v, label: v }))}
        />
        <div style={{ marginBottom: 6, fontSize: 13 }}>处理说明</div>
        <Input.TextArea
          rows={3}
          placeholder="选填，如：已联系渠道核对流水"
          value={assign.note}
          onChange={(e) => setAssign((prev) => ({ ...prev, note: e.target.value }))}
        />
      </Modal>
    </>
  );
}
