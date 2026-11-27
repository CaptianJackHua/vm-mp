import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Form,
  Input,
  Modal,
  Row,
  Space,
  Table,
  Tag,
  message
} from 'antd';
import { CloudUploadOutlined, ReloadOutlined, RollbackOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { api } from '../lib/api';
import { PageHead, StatCard } from './common';
import { fmtTime } from '../lib/format';

export default function Templates() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [releaseOpen, setReleaseOpen] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api('/admin/templates');
      setData(res);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const release = async () => {
    try {
      const values = await form.validateFields();
      await api('/admin/templates/release', { method: 'POST', body: values });
      message.success('模板已发布至全部商户');
      setReleaseOpen(false);
      form.resetFields();
      load();
    } catch (e) {
      if (e.message) message.error(e.message);
    }
  };

  const rollback = (record) => {
    Modal.confirm({
      title: `回退至模板 ${record.version}？`,
      content: '当前版本将标记为已回退，授权模板版本同步更新，操作将记录在操作日志中。',
      okText: '确认回退',
      onOk: async () => {
        try {
          await api(`/admin/templates/${record.id}/rollback`, { method: 'POST' });
          message.success('模板已回退');
          load();
        } catch (e) {
          message.error(e.message);
        }
      }
    });
  };

  const refreshAuth = async () => {
    try {
      await api('/admin/authorization/refresh', { method: 'POST' });
      message.success('授权状态已刷新');
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  if (loading || !data) {
    return <div style={{ padding: 80, textAlign: 'center' }}>加载中…</div>;
  }

  const { list, authorization } = data;
  const current = list.find((t) => t.isCurrent);
  const expireDays = dayjs(authorization.expiresAt).diff(dayjs(), 'day');

  return (
    <>
      <PageHead
        title="模板与授权"
        desc="查看微信服务商授权状态与有效期，管理小程序模板版本，记录模板发版与回退操作"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={load}>
              刷新
            </Button>
            <Button type="primary" icon={<CloudUploadOutlined />} onClick={() => setReleaseOpen(true)}>
              发布新版本
            </Button>
          </Space>
        }
      />

      {expireDays <= 30 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`微信服务商授权将在 ${expireDays} 天后到期，请及时完成续约授权`}
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={14}>
          <Card
            title={
              <span>
                <SafetyCertificateOutlined style={{ color: '#1677ff', marginRight: 6 }} />
                微信服务商授权
              </span>
            }
            extra={
              <Button size="small" onClick={refreshAuth}>
                刷新授权状态
              </Button>
            }
          >
            <Descriptions column={2} size="small">
              <Descriptions.Item label="授权状态">
                <Tag color="green">
                  {authorization.status === 'authorized' ? '已授权' : authorization.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="授权服务商">{authorization.provider}</Descriptions.Item>
              <Descriptions.Item label="小程序 AppID">{authorization.appId}</Descriptions.Item>
              <Descriptions.Item label="授权模板版本">{authorization.templateVersion}</Descriptions.Item>
              <Descriptions.Item label="授权时间">{fmtTime(authorization.authorizedAt, 'YYYY-MM-DD')}</Descriptions.Item>
              <Descriptions.Item label="到期时间">
                <span style={{ color: expireDays <= 30 ? '#fa8c16' : undefined }}>
                  {fmtTime(authorization.expiresAt, 'YYYY-MM-DD')}（剩余 {expireDays} 天）
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="最近校验">{fmtTime(authorization.verifiedAt)}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} xl={10}>
          <StatCard
            title="当前线上模板版本"
            value={current?.version || '-'}
            icon={<CloudUploadOutlined />}
            color="#1677ff"
            hint={`发布于 ${current ? fmtTime(current.releasedAt, 'YYYY-MM-DD HH:mm') : '-'}`}
          />
          <Card size="small" style={{ marginTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>版本说明</div>
            <div style={{ fontSize: 12, color: '#5c6470', lineHeight: 1.8 }}>
              {current?.remark || '暂无说明'}
            </div>
            <div style={{ fontSize: 12, color: '#8a919f', marginTop: 10 }}>
              发版后将通过微信服务商能力下发至全部授权商户小程序。
            </div>
          </Card>
        </Col>
      </Row>

      <Card title="模板版本记录" style={{ marginTop: 16 }}>
        <Table
          size="small"
          rowKey="id"
          dataSource={list}
          pagination={false}
          columns={[
            {
              title: '版本号',
              dataIndex: 'version',
              width: 150,
              render: (v, r) => (
                <span>
                  <b>{v}</b>
                  {r.isCurrent && <Tag color="blue" style={{ marginLeft: 8 }}>当前</Tag>}
                </span>
              )
            },
            {
              title: '状态',
              dataIndex: 'status',
              width: 110,
              render: (v) => (
                <Tag color={v === 'released' ? 'green' : v === 'rolled_back' ? 'orange' : 'default'}>
                  {v === 'released' ? '已发布' : v === 'rolled_back' ? '已回退' : '草稿'}
                </Tag>
              )
            },
            { title: '版本说明', dataIndex: 'remark', ellipsis: true },
            { title: '操作人', dataIndex: 'operator', width: 100 },
            { title: '发布时间', dataIndex: 'releasedAt', width: 150, render: (v) => fmtTime(v) },
            {
              title: '回退时间',
              dataIndex: 'rolledBackAt',
              width: 150,
              render: (v) => (v ? fmtTime(v) : <span style={{ color: '#c6ccd6' }}>-</span>)
            },
            {
              title: '操作',
              width: 130,
              render: (_, r) =>
                r.isCurrent ? (
                  <span style={{ fontSize: 12, color: '#8a919f' }}>线上运行中</span>
                ) : (
                  <Button
                    type="link"
                    size="small"
                    icon={<RollbackOutlined />}
                    disabled={r.status === 'draft'}
                    onClick={() => rollback(r)}
                  >
                    回退至此版本
                  </Button>
                )
            }
          ]}
        />
        <div style={{ fontSize: 12, color: '#8a919f', marginTop: 12 }}>
          模板发版与回退操作均会记录操作人、时间与内容，可在「商户与权限 - 操作日志」中追溯。
        </div>
      </Card>

      <Modal
        open={releaseOpen}
        title="发布小程序模板新版本"
        okText="确认发布"
        onCancel={() => setReleaseOpen(false)}
        onOk={release}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" preserve={false} style={{ marginTop: 12 }}>
          <Form.Item
            name="version"
            label="版本号"
            rules={[
              { required: true, message: '请输入版本号' },
              { pattern: /^v\d+\.\d+\.\d+(-[a-zA-Z0-9.]+)?$/, message: '格式如 v1.3.0 或 v1.3.0-rc.1' }
            ]}
          >
            <Input placeholder="v1.3.0" />
          </Form.Item>
          <Form.Item name="remark" label="版本说明">
            <Input.TextArea rows={3} placeholder="本次模板更新内容" />
          </Form.Item>
          <Alert
            type="info"
            showIcon
            message="发布后，当前线上版本将标记为历史版本，授权模板版本自动更新。"
          />
        </Form>
      </Modal>
    </>
  );
}
