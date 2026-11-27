import dayjs from 'dayjs';

export const money = (n) => `¥${Number(n || 0).toFixed(2)}`;

export const num = (n) => Number(n || 0).toFixed(2);

export const fmtTime = (time, pattern = 'YYYY-MM-DD HH:mm') =>
  time ? dayjs(time).format(pattern) : '-';

export const ORDER_STATUS = {
  pending_pay: { text: '待付款', color: 'orange' },
  pending_ship: { text: '待发货', color: 'blue' },
  pending_receive: { text: '待收货', color: 'geekblue' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'default' },
  refunding: { text: '退款中', color: 'volcano' },
  refunded: { text: '已退款', color: 'red' }
};

export const REFUND_STATUS = {
  pending: { text: '待处理', color: 'orange' },
  done: { text: '退款成功', color: 'green' },
  rejected: { text: '已驳回', color: 'red' }
};

export const AUDIT_STATUS = {
  pending: { text: '待审核', color: 'orange' },
  approved: { text: '已通过', color: 'green' },
  rejected: { text: '已驳回', color: 'red' }
};

export const PRODUCT_STATUS = {
  approved: { text: '已上架审核通过', color: 'green' },
  pending: { text: '待审核', color: 'orange' },
  rejected: { text: '已驳回', color: 'red' },
  draft: { text: '草稿', color: 'default' },
  offline: { text: '已下架', color: 'default' }
};

export const CHANNEL_LABEL = {
  zhongbing: '中兵收银',
  wxpay: '微信支付',
  '': '未支付'
};

export function statusText(map, key) {
  return map[key]?.text || key;
}
