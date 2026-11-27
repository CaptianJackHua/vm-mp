import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Drawer,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Steps,
  Table,
  Tag,
  message
} from 'antd';
import { DownloadOutlined, ReloadOutlined, SearchOutlined, SendOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { api, downloadFile } from '../lib/api';
import { useAdmin } from './AdminLayout';
import { CHANNEL_TEXT, OrderStatusTag, PageHead } from './common';
import { REFUND_STATUS, fmtTime, money } from '../lib/format';

const { RangePicker } = DatePicker;

export default function OrdersAdmin() {
  const { isSuper } = useAdmin();
  const [filters, setFilters] = useState({ merchantId: '', status: '', channel: '', keyword: '' });
  const [range, setRange] = useState(null);
  const [list, setList] = useState([]);
  const [merchants, setMerchants] = useState([]);
  const [summary, setSummary] = useState({ total: 0, amount: 0 });
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState({ open: false, order: null, loading: false });
  const [shipOpen, setShipOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [shipForm] = Form.useForm();
  const [refundForm] = Form.useForm();

  const params = () => {
    const qs = new URLSearchParams({ ...filters });
    if (range?.[0]) qs.set('start', range[0].format('YYYY-MM-DD'));
    if (range?.[1]) qs.set('end', range[1].format('YYYY-MM-DD'));
    return qs;
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await api(`/admin/orders?${params().toString()}`);
      setList(res.list);
      setMerchants(res.merchants);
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
  }, [filters]);

  const patch = (p) => setFilters((prev) => ({ ...prev, ...p }));

  const openDetail = async (record) => {
    setDrawer({ open: true, order: record, loading: true });
    try {
      const res = await api(`/admin/orders/${record.id}`);
      setDrawer({ open: true, order: res.order, loading: false });
    } catch (e) {
      message.error(e.message);
      setDrawer({ open: false, order: null, loading: false });
    }
  };

  const exportCsv = async () => {
    try {
      await downloadFile(`/admin/orders/export?${params().toString()}`, `orders-${dayjs().format('YYYYMMDD')}.csv`);
      message.success('订单明细已导出');
    } catch (e) {
      message.error(e.message);
    }
  };

  const ship = async () => {
    try {
      const values = await shipForm.validateFields();
      await api(`/admin/orders/${drawer.order.id}/ship`, { method: 'POST', body: values });
      message.success('发货成功，物流信息已回写');
      setShipOpen(false);
      shipForm.resetFields();
      load();
      openDetail(drawer.order);
    } catch (e) {
      if (e.message) message.error(e.message);
    }
  };

  const refund = async () => {
    try {
      const values = await refundForm.validateFields();
      await api(`/admin/orders/${drawer.order.id}/refund`, { method: 'POST', body: values });
      message.success('退款已发起，进入售后审核');
      setRefundOpen(false);
      refundForm.resetFields();
      load();
      openDetail(drawer.order);
    } catch (e) {
      if (e.message) message.error(e.message);
    }
  };

  const order = drawer.order;

  return (
    <>
      <PageHead
        title="订单管理"
        desc="汇总中兵收银与微信支付双链路订单，支持发货、退款与订单明细导出"
        extra={
          <Space>
            <Button icon={<DownloadOutlined />} onClick={exportCsv}>
              导出订单明细
            </Button>
            <Button icon={<ReloadOutlined />} onClick={load}>
              刷新
            </Button>
          </Space>
        }
      />

      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]}>
          {isSuper && (
            <Col xs={12} md={4}>
              <Select
                allowClear
                style={{ width: '100%' }}
                placeholder="全部商户"
                value={filters.merchantId || undefined}
                onChange={(v) => patch({ merchantId: v || '' })}
                options={merchants.map((m) => ({ value: m.id, label: m.name }))}
              />
            </Col>
          )}
          <Col xs={12} md={3}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="订单状态"
              value={filters.status || undefined}
              onChange={(v) => patch({ status: v || '' })}
              options={[
                { value: 'pending_pay', label: '待付款' },
                { value: 'pending_ship', label: '待发货' },
                { value: 'pending_receive', label: '待收货' },
                { value: 'completed', label: '已完成' },
                { value: 'refunding', label: '退款中' },
                { value: 'refunded', label: '已退款' },
                { value: 'cancelled', label: '已取消' }
              ]}
            />
          </Col>
          <Col xs={12} md={3}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="支付通道"
              value={filters.channel || undefined}
              onChange={(v) => patch({ channel: v || '' })}
              options={[
                { value: 'zhongbing', label: '中兵收银' },
                { value: 'wxpay', label: '微信支付' }
              ]}
            />
          </Col>
          <Col xs={24} md={6}>
            <RangePicker style={{ width: '100%' }} value={range} onChange={setRange} />
          </Col>
          <Col xs={24} md={5}>
            <Input
              allowClear
              placeholder="订单号 / 收货人 / 手机号"
              prefix={<SearchOutlined />}
              value={filters.keyword}
              onChange={(e) => patch({ keyword: e.target.value })}
              onPressEnter={load}
            />
          </Col>
          <Col xs={24} md={3}>
            <Button type="primary" block onClick={load}>
              查询
            </Button>
          </Col>
        </Row>
      </Card>

      <div style={{ marginBottom: 12, fontSize: 13, color: '#8a919f' }}>
        共 {summary.total} 笔订单 · 已支付合计 <b style={{ color: '#1677ff' }}>{money(summary.amount)}</b>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={list}
        scroll={{ x: 1150 }}
        pagination={{ pageSize: 8, showSizeChanger: false }}
        columns={[
          {
            title: '订单号',
            dataIndex: 'orderNo',
            width: 175,
            fixed: 'left',
            render: (v) => <a onClick={() => openDetail(list.find((o) => o.orderNo === v))}>{v}</a>
          },
          { title: '商户', dataIndex: 'merchantName', width: 110 },
          { title: '买家', dataIndex: 'buyerName', width: 90 },
          {
            title: '商品',
            width: 140,
            render: (_, r) => (
              <div style={{ fontSize: 12 }}>
                {r.items[0]?.name}
                {r.items.length > 1 && <span style={{ color: '#8a919f' }}> 等 {r.items.length} 种</span>}
              </div>
            )
          },
          {
            title: '实付',
            dataIndex: 'payAmount',
            width: 100,
            align: 'right',
            render: (v) => <span style={{ color: '#f5222d', fontWeight: 600 }}>{money(v)}</span>
          },
          { title: '通道', dataIndex: 'payChannel', width: 100, render: (v) => CHANNEL_TEXT[v] || '-' },
          { title: '状态', dataIndex: 'status', width: 100, render: (s) => <OrderStatusTag status={s} /> },
          { title: '下单时间', dataIndex: 'createdAt', width: 150, render: (v) => fmtTime(v) },
          {
            title: '操作',
            width: 150,
            fixed: 'right',
            render: (_, r) => (
              <Space size={2}>
                <Button type="link" size="small" onClick={() => openDetail(r)}>
                  详情
                </Button>
                {r.status === 'pending_ship' && (
                  <Button
                    type="link"
                    size="small"
                    icon={<SendOutlined />}
                    onClick={() => {
                      setDrawer({ open: true, order: r, loading: false });
                      setShipOpen(true);
                    }}
                  >
                    发货
                  </Button>
                )}
              </Space>
            )
          }
        ]}
      />

      <Drawer
        open={drawer.open}
        width={640}
        loading={drawer.loading}
        title="订单详情"
        onClose={() => setDrawer({ open: false, order: null })}
        extra={
          order && (
            <Space>
              {order.status === 'pending_ship' && (
                <Button type="primary" icon={<SendOutlined />} onClick={() => setShipOpen(true)}>
                  发货
                </Button>
              )}
              {['pending_ship', 'pending_receive', 'completed'].includes(order.status) && (
                <Button
                  danger
                  onClick={() => {
                    refundForm.setFieldsValue({ amount: order.payAmount, reason: '' });
                    setRefundOpen(true);
                  }}
                >
                  发起退款
                </Button>
              )}
            </Space>
          )
        }
      >
        {order && (
          <>
            <Descriptions column={2} size="small" bordered>
              <Descriptions.Item label="订单号" span={2}>
                {order.orderNo}
              </Descriptions.Item>
              <Descriptions.Item label="商户">{order.merchantName}</Descriptions.Item>
              <Descriptions.Item label="买家">{order.buyerName}</Descriptions.Item>
              <Descriptions.Item label="订单状态">
                <OrderStatusTag status={order.status} />
              </Descriptions.Item>
              <Descriptions.Item label="支付通道">{CHANNEL_TEXT[order.payChannel] || '-'}</Descriptions.Item>
              <Descriptions.Item label="下单时间">{fmtTime(order.createdAt)}</Descriptions.Item>
              <Descriptions.Item label="支付时间">{order.paidAt ? fmtTime(order.paidAt) : '-'}</Descriptions.Item>
              <Descriptions.Item label="收货人">
                {order.address.name} · {order.address.phone}
              </Descriptions.Item>
              <Descriptions.Item label="实付金额">
                <span style={{ color: '#f5222d', fontWeight: 600 }}>{money(order.payAmount)}</span>
              </Descriptions.Item>
              <Descriptions.Item label="收货地址" span={2}>
                {order.address.region} {order.address.detail}
              </Descriptions.Item>
              {order.remark && (
                <Descriptions.Item label="买家备注" span={2}>
                  {order.remark}
                </Descriptions.Item>
              )}
            </Descriptions>

            <div style={{ fontWeight: 600, margin: '18px 0 10px' }}>商品明细</div>
            <Table
              size="small"
              rowKey={(r) => `${r.productId}-${r.spec}`}
              pagination={false}
              dataSource={order.items}
              columns={[
                { title: '商品', dataIndex: 'name' },
                { title: '规格', dataIndex: 'spec', width: 110 },
                { title: '单价', dataIndex: 'price', width: 90, align: 'right', render: (v) => money(v) },
                { title: '数量', dataIndex: 'qty', width: 70, align: 'right' },
                { title: '小计', width: 90, align: 'right', render: (_, r) => money(r.price * r.qty) }
              ]}
            />
            <div style={{ textAlign: 'right', fontSize: 12, color: '#8a919f', marginTop: 8 }}>
              商品金额 {money(order.goodsAmount)} + 运费 {money(order.freight)} - 优惠 {money(order.discount)} ={' '}
              <b style={{ color: '#f5222d', fontSize: 14 }}>{money(order.payAmount)}</b>
            </div>

            {order.logistics && (
              <>
                <div style={{ fontWeight: 600, margin: '18px 0 10px' }}>
                  物流信息（{order.logistics.company} {order.logistics.no}）
                </div>
                <Steps
                  direction="vertical"
                  size="small"
                  current={0}
                  items={[...order.logistics.tracks].reverse().map((t) => ({
                    title: t.desc,
                    description: fmtTime(t.time)
                  }))}
                />
              </>
            )}

            {order.refund && (
              <>
                <div style={{ fontWeight: 600, margin: '18px 0 10px' }}>退款信息</div>
                <Descriptions column={2} size="small" bordered>
                  <Descriptions.Item label="退款状态">
                    <Tag color={REFUND_STATUS[order.refund.status]?.color}>{REFUND_STATUS[order.refund.status]?.text}</Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="退款金额">{money(order.refund.amount)}</Descriptions.Item>
                  <Descriptions.Item label="申请原因" span={2}>
                    {order.refund.reason}
                  </Descriptions.Item>
                  {order.refund.remark && (
                    <Descriptions.Item label="处理备注" span={2}>
                      {order.refund.remark}
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </>
            )}
          </>
        )}
      </Drawer>

      <Modal
        open={shipOpen}
        title="订单发货"
        okText="确认发货"
        onCancel={() => setShipOpen(false)}
        onOk={ship}
        destroyOnHidden
      >
        <Form form={shipForm} layout="vertical" preserve={false} style={{ marginTop: 12 }}>
          <Form.Item name="company" label="物流公司" rules={[{ required: true, message: '请选择物流公司' }]}>
            <Select
              options={['顺丰速运', '京东物流', '中通快递', '圆通速递', '韵达快递'].map((v) => ({ value: v, label: v }))}
            />
          </Form.Item>
          <Form.Item name="no" label="运单号" rules={[{ required: true, message: '请输入运单号' }]}>
            <Input placeholder="请输入物流单号" />
          </Form.Item>
          <div style={{ fontSize: 12, color: '#8a919f' }}>
            发货后订单状态变为「待收货」，物流轨迹将同步至小程序订单详情。
          </div>
        </Form>
      </Modal>

      <Modal
        open={refundOpen}
        title="发起退款"
        okText="确认发起"
        okButtonProps={{ danger: true }}
        onCancel={() => setRefundOpen(false)}
        onOk={refund}
        destroyOnHidden
      >
        <Form form={refundForm} layout="vertical" preserve={false} style={{ marginTop: 12 }}>
          <Form.Item name="amount" label="退款金额（元）" rules={[{ required: true }]}>
            <InputNumber min={0.01} precision={2} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reason" label="退款原因">
            <Input.TextArea rows={3} placeholder="如：平台协商退款 / 商品缺货" />
          </Form.Item>
          <div style={{ fontSize: 12, color: '#8a919f' }}>发起后进入售后处理，审核通过后回写退款结果。</div>
        </Form>
      </Modal>
    </>
  );
}
