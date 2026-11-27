import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Descriptions,
  Drawer,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  message
} from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { api } from '../lib/api';
import { useAdmin } from './AdminLayout';
import { CHANNEL_TEXT, OrderStatusTag, PageHead } from './common';
import { REFUND_STATUS, fmtTime, money } from '../lib/format';

export default function AfterSales() {
  const { isSuper } = useAdmin();
  const [status, setStatus] = useState('');
  const [merchantId, setMerchantId] = useState('');
  const [merchants, setMerchants] = useState([]);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [handle, setHandle] = useState({ open: false, record: null, action: 'approve', remark: '' });

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status, merchantId });
      const res = await api(`/admin/refunds?${qs.toString()}`);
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
  }, [status, merchantId]);

  useEffect(() => {
    if (isSuper) {
      api('/admin/merchants')
        .then((res) => setMerchants(res.list))
        .catch(() => {});
    }
  }, [isSuper]);

  const submitHandle = async () => {
    try {
      await api(`/admin/refunds/${handle.record.id}/handle`, {
        method: 'POST',
        body: { action: handle.action, remark: handle.remark }
      });
      message.success(handle.action === 'approve' ? '退款已通过并回写结果' : '退款已驳回');
      setHandle({ open: false, record: null, action: 'approve', remark: '' });
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  const pendingCount = list.filter((r) => r.status === 'pending').length;
  const pendingAmount = list.filter((r) => r.status === 'pending').reduce((s, r) => s + r.amount, 0);

  return (
    <>
      <PageHead
        title="售后处理"
        desc="退换货审核、退款发起与结果回写；支持按商户与状态筛选"
        extra={
          <Button icon={<ReloadOutlined />} onClick={load}>
            刷新
          </Button>
        }
      />

      <div style={{ display: 'flex', gap: 16, marginBottom: 14, fontSize: 13, color: '#8a919f', flexWrap: 'wrap' }}>
        <span>
          待处理退款 <b style={{ color: '#fa8c16', fontSize: 16 }}>{pendingCount}</b> 笔
        </span>
        <span>
          待退金额 <b style={{ color: '#f5222d', fontSize: 16 }}>{money(pendingAmount)}</b>
        </span>
      </div>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            allowClear
            placeholder="全部状态"
            style={{ width: 140 }}
            value={status || undefined}
            onChange={(v) => setStatus(v || '')}
            options={[
              { value: 'pending', label: '待处理' },
              { value: 'done', label: '退款成功' },
              { value: 'rejected', label: '已驳回' }
            ]}
          />
          {isSuper && (
            <Select
              allowClear
              placeholder="全部商户"
              style={{ width: 170 }}
              value={merchantId || undefined}
              onChange={(v) => setMerchantId(v || '')}
              options={merchants.map((m) => ({ value: m.id, label: m.name }))}
            />
          )}
          <Button onClick={load}>查询</Button>
        </Space>
      </Card>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={list}
        scroll={{ x: 1150 }}
        pagination={{ pageSize: 8, showSizeChanger: false }}
        columns={[
          { title: '订单号', dataIndex: 'orderNo', width: 170, render: (v) => <a onClick={() => setDetail(list.find((r) => r.orderNo === v))}>{v}</a> },
          { title: '商户', dataIndex: 'merchantName', width: 110 },
          { title: '买家', dataIndex: 'buyerName', width: 90 },
          { title: '类型', dataIndex: 'type', width: 90, render: (v) => <Tag>{v}</Tag> },
          { title: '退款金额', dataIndex: 'amount', width: 110, align: 'right', render: (v) => <span style={{ color: '#f5222d', fontWeight: 600 }}>{money(v)}</span> },
          { title: '申请原因', dataIndex: 'reason', ellipsis: true },
          { title: '状态', dataIndex: 'status', width: 100, render: (v) => <Tag color={REFUND_STATUS[v]?.color}>{REFUND_STATUS[v]?.text}</Tag> },
          { title: '申请时间', dataIndex: 'createdAt', width: 150, render: (v) => fmtTime(v) },
          {
            title: '操作',
            width: 170,
            fixed: 'right',
            render: (_, r) => (
              <Space size={2}>
                <Button type="link" size="small" onClick={() => setDetail(r)}>
                  详情
                </Button>
                {r.status === 'pending' && (
                  <>
                    <Button
                      type="link"
                      size="small"
                      onClick={() => setHandle({ open: true, record: r, action: 'approve', remark: '' })}
                    >
                      通过
                    </Button>
                    <Button
                      type="link"
                      size="small"
                      danger
                      onClick={() => setHandle({ open: true, record: r, action: 'reject', remark: '' })}
                    >
                      驳回
                    </Button>
                  </>
                )}
              </Space>
            )
          }
        ]}
      />

      <Drawer open={!!detail} width={560} title="退款单详情" onClose={() => setDetail(null)}>
        {detail && (
          <>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="订单号">{detail.orderNo}</Descriptions.Item>
              <Descriptions.Item label="商户">{detail.merchantName}</Descriptions.Item>
              <Descriptions.Item label="买家">{detail.buyerName}</Descriptions.Item>
              <Descriptions.Item label="退款金额">
                <span style={{ color: '#f5222d', fontWeight: 600 }}>{money(detail.amount)}</span>
              </Descriptions.Item>
              <Descriptions.Item label="退款原因">{detail.reason}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={REFUND_STATUS[detail.status]?.color}>{REFUND_STATUS[detail.status]?.text}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="申请时间">{fmtTime(detail.createdAt)}</Descriptions.Item>
              {detail.remark && <Descriptions.Item label="处理备注">{detail.remark}</Descriptions.Item>}
            </Descriptions>

            {detail.order && (
              <>
                <div style={{ fontWeight: 600, margin: '18px 0 10px' }}>关联订单</div>
                <Descriptions column={2} size="small" bordered>
                  <Descriptions.Item label="订单状态">
                    <OrderStatusTag status={detail.order.status} />
                  </Descriptions.Item>
                  <Descriptions.Item label="支付通道">{CHANNEL_TEXT[detail.order.payChannel] || '-'}</Descriptions.Item>
                  <Descriptions.Item label="实付金额">{money(detail.order.payAmount)}</Descriptions.Item>
                  <Descriptions.Item label="下单时间">{fmtTime(detail.order.createdAt)}</Descriptions.Item>
                  <Descriptions.Item label="收货信息" span={2}>
                    {detail.order.address.name} · {detail.order.address.phone} · {detail.order.address.region}{' '}
                    {detail.order.address.detail}
                  </Descriptions.Item>
                </Descriptions>
              </>
            )}

            <div style={{ fontWeight: 600, margin: '18px 0 10px' }}>处理进度</div>
            {(detail.timeline || []).map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    background: i === 0 ? '#1677ff' : '#d9d9d9',
                    marginTop: 5,
                    flexShrink: 0
                  }}
                />
                <div>
                  <div style={{ fontSize: 13 }}>{t.text}</div>
                  <div style={{ fontSize: 11, color: '#8a919f' }}>{fmtTime(t.time)}</div>
                </div>
              </div>
            ))}

            {detail.status === 'pending' && (
              <Space style={{ marginTop: 12 }}>
                <Button
                  type="primary"
                  onClick={() => {
                    setHandle({ open: true, record: detail, action: 'approve', remark: '' });
                    setDetail(null);
                  }}
                >
                  审核通过并退款
                </Button>
                <Button
                  danger
                  onClick={() => {
                    setHandle({ open: true, record: detail, action: 'reject', remark: '' });
                    setDetail(null);
                  }}
                >
                  驳回申请
                </Button>
              </Space>
            )}
          </>
        )}
      </Drawer>

      <Modal
        open={handle.open}
        title={handle.action === 'approve' ? '确认退款' : '驳回退款申请'}
        okText={handle.action === 'approve' ? '确认退款' : '确认驳回'}
        okButtonProps={{ danger: handle.action === 'reject' }}
        onCancel={() => setHandle({ open: false, record: null, action: 'approve', remark: '' })}
        onOk={submitHandle}
      >
        {handle.record && (
          <div style={{ marginBottom: 12, fontSize: 13, color: '#5c6470' }}>
            订单 {handle.record.orderNo} · 退款金额{' '}
            <b style={{ color: '#f5222d' }}>{money(handle.record.amount)}</b>
          </div>
        )}
        <Input.TextArea
          rows={3}
          placeholder={handle.action === 'approve' ? '处理备注（选填）' : '请填写驳回原因'}
          value={handle.remark}
          onChange={(e) => setHandle((prev) => ({ ...prev, remark: e.target.value }))}
        />
        <div style={{ fontSize: 12, color: '#8a919f', marginTop: 8 }}>
          {handle.action === 'approve'
            ? '通过后执行原路退款，并将退款结果回写订单。'
            : '驳回原因将同步至小程序售后记录。'}
        </div>
      </Modal>
    </>
  );
}
