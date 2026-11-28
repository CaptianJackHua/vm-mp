// 浏览器端 Mock API：用于 GitHub Pages 等无后端的静态部署环境。
// 业务逻辑与 server/routes 保持一致，数据持久化在 localStorage（键名 vm-mp-mock-db）。
import { seedData } from '../../server/seed.js';
import { money, dateKey, nowISO, uid } from '../../shared/utils.js';

const STORE_KEY = 'vm-mp-mock-db';
const SEED_VERSION = 2;

let state = null;

function clone(x) {
  if (x === undefined || x === null || typeof x !== 'object') return x;
  return JSON.parse(JSON.stringify(x));
}

function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    /* 存储失败时仅在内存中运行 */
  }
}

function db() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed._v === SEED_VERSION) {
        state = parsed;
        return state;
      }
    }
  } catch {
    /* ignore */
  }
  state = { ...seedData(), _v: SEED_VERSION };
  persist();
  return state;
}

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  err.__http = true;
  return err;
}

function issueToken(payload) {
  return 'mock.' + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}

function parseToken(headers = {}) {
  const h = headers.Authorization || headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token.startsWith('mock.')) return null;
  try {
    return JSON.parse(decodeURIComponent(escape(atob(token.slice(5)))));
  } catch {
    return null;
  }
}

/* ---------------- 通用业务函数（与后端保持一致） ---------------- */

const findMerchant = (d, appId) => d.merchants.find((m) => m.appId === appId);
const merchantName = (d, id) => (d.merchants.find((m) => m.id === id) || {}).shortName || '-';

function specPrice(p, label) {
  const s = (p.specs || []).find((x) => x.label === label);
  return s ? money(p.price + (s.delta || 0)) : null;
}

function settle(d, merchant, goodsAmount) {
  const promotion = d.config.promotions[merchant.id] || null;
  const discount = promotion && goodsAmount >= promotion.threshold ? promotion.reduce : 0;
  const freightRule = merchant.freight || { base: 0, freeOver: 0 };
  const freight = goodsAmount >= freightRule.freeOver ? 0 : freightRule.base;
  return {
    discount: money(discount),
    freight: money(freight),
    payAmount: money(goodsAmount + freight - discount),
    promotion
  };
}

function productPublicView(d, p) {
  const category = d.categories.find((c) => c.id === p.categoryId);
  const merchant = d.merchants.find((m) => m.id === p.merchantId);
  return {
    ...p,
    categoryName: category ? category.name : '',
    merchantName: merchant ? merchant.shortName : '',
    merchantAppId: merchant ? merchant.appId : ''
  };
}

function productViewAdmin(d, p) {
  return {
    ...p,
    merchantName: merchantName(d, p.merchantId),
    categoryName: (d.categories.find((c) => c.id === p.categoryId) || {}).name || '',
    audit: d.audits.find((a) => a.productId === p.id) || null
  };
}

function cartView(d, userId, merchantId, appId) {
  const merchant = merchantId
    ? d.merchants.find((m) => m.id === merchantId)
    : findMerchant(d, appId);
  if (!merchant) return null;
  const items = d.carts
    .filter((c) => c.userId === userId && c.merchantId === merchant.id)
    .map((c) => {
      const p = d.products.find((x) => x.id === c.productId);
      const valid =
        p && p.status === 'approved' && p.channelStatus === 'on' && !!specPrice(p, c.spec);
      const price = p && specPrice(p, c.spec);
      return {
        id: c.id,
        cartId: c.id,
        productId: c.productId,
        merchantId: c.merchantId,
        spec: c.spec,
        qty: c.qty,
        name: p ? p.name : '商品已下架',
        image: p ? (p.images || [])[0] : '',
        price: price || 0,
        stock: p ? p.stock : 0,
        valid,
        enough: p ? p.stock >= c.qty : false,
        invalidReason: !p
          ? '商品不存在'
          : p.status !== 'approved'
          ? '商品未通过审核'
          : p.channelStatus !== 'on'
          ? '商品已下架'
          : !price
          ? '规格已失效'
          : ''
      };
    });
  const validItems = items.filter((i) => i.valid && i.enough);
  const goodsAmount = money(validItems.reduce((s, i) => s + i.price * i.qty, 0));
  const totals = settle(d, merchant, goodsAmount);
  return {
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    goodsAmount,
    ...totals
  };
}

function adminProfile(d, user) {
  const merchant = d.merchants.find((m) => m.id === user.merchantId) || null;
  const role = d.roles.find(
    (r) => r.id === (user.role === 'super' ? 'role_super' : 'role_merchant')
  );
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    merchantId: user.merchantId,
    merchantName: merchant ? merchant.shortName : '全平台',
    permissions: role ? role.permissions : []
  };
}

function addLog(d, operator, module, action, target, detail) {
  d.logs.unshift({
    id: uid('log'),
    operator,
    module,
    action,
    target,
    detail,
    ip: '10.20.31.8',
    time: nowISO()
  });
}

function nextSeq(d) {
  d.seq = (d.seq || 1000) + 1;
  return d.seq;
}

const scopeOf = (user) => (user && user.role === 'super' ? null : user.merchantId);
const inScope = (user, merchantId) => {
  const s = scopeOf(user);
  return !s || s === merchantId;
};

function requireAdmin(ctx) {
  if (!ctx.user || ctx.user.kind !== 'admin') throw httpError(401, '请先登录管理后台');
}
function requireSuper(ctx) {
  requireAdmin(ctx);
  if (ctx.user.role !== 'super') throw httpError(403, '仅平台超级管理员可执行该操作');
}
function requireShopUser(ctx) {
  if (!ctx.user || ctx.user.kind !== 'shop') throw httpError(401, '请先授权登录');
}
function shopUser(d, ctx) {
  return d.shopUsers.find((u) => u.id === ctx.user.uid);
}

function createAudit(d, product, merchantId) {
  const audit = {
    id: uid('a'),
    productId: product.id,
    merchantId,
    submittedAt: nowISO(),
    status: 'pending',
    rejectReason: '',
    auditor: '',
    auditedAt: null
  };
  d.audits.unshift(audit);
  return audit;
}

function orderViewAdmin(d, o) {
  return {
    ...o,
    merchantName: merchantName(d, o.merchantId),
    buyerName: (d.shopUsers.find((u) => u.id === o.userId) || {}).nickname || '-',
    refund: o.refundId ? d.refunds.find((r) => r.id === o.refundId) : null,
    channelLabel:
      o.payChannel === 'zhongbing' ? '中兵收银' : o.payChannel === 'wxpay' ? '微信支付' : '未支付'
  };
}

/* ---------------- 路由表 ---------------- */

const ROUTES = [
  /* ===== 认证 ===== */
  {
    m: 'POST',
    p: ['auth', 'login'],
    h: (ctx) => {
      const d = db();
      const { username, password } = ctx.body || {};
      const user = d.users.find((u) => u.username === username && u.password === password);
      if (!user) throw httpError(400, '账号或密码错误');
      const token = issueToken({
        kind: 'admin',
        uid: user.id,
        role: user.role,
        merchantId: user.merchantId
      });
      return { token, profile: adminProfile(d, user) };
    }
  },
  {
    m: 'GET',
    p: ['auth', 'me'],
    h: (ctx) => {
      const d = db();
      if (!ctx.user) throw httpError(401, '登录已失效，请重新登录');
      const user = d.users.find((u) => u.id === ctx.user.uid);
      if (!user) throw httpError(401, '账号不存在');
      return { profile: adminProfile(d, user) };
    }
  },
  {
    m: 'POST',
    p: ['auth', 'shop', 'login'],
    h: (ctx) => {
      const d = db();
      const merchant = findMerchant(d, (ctx.body || {}).appId);
      if (!merchant) throw httpError(400, '未识别到所属供应商，请检查 AppID');
      const openId = `wx_openid_${merchant.id}_demo`;
      let user = d.shopUsers.find((u) => u.openId === openId);
      if (!user) {
        user = {
          id: uid('su'),
          openId,
          nickname: `微信用户${Math.floor(Math.random() * 9000 + 1000)}`,
          avatar: '',
          phone: '',
          merchantId: merchant.id,
          createdAt: nowISO()
        };
        d.shopUsers.push(user);
        persist();
      }
      const token = issueToken({ kind: 'shop', uid: user.id, merchantId: merchant.id });
      return { token, user: clone(user), merchant: clone(merchant) };
    }
  },
  {
    m: 'PUT',
    p: ['auth', 'shop', 'phone'],
    h: (ctx) => {
      const d = db();
      if (!ctx.user) throw httpError(401, '登录已失效，请重新登录');
      const user = d.shopUsers.find((u) => u.id === ctx.user.uid);
      if (!user) throw httpError(401, '用户不存在');
      const phone = String((ctx.body || {}).phone || '').trim();
      if (!/^1[3-9]\d{9}$/.test(phone)) throw httpError(400, '请输入正确的手机号');
      user.phone = phone;
      persist();
      return { user: clone(user) };
    }
  },
  {
    m: 'GET',
    p: ['auth', 'shop', 'me'],
    h: (ctx) => {
      const d = db();
      if (!ctx.user) throw httpError(401, '登录已失效，请重新登录');
      const user = d.shopUsers.find((u) => u.id === ctx.user.uid);
      if (!user) throw httpError(401, '用户不存在');
      return { user: clone(user) };
    }
  },

  /* ===== 商城（公开） ===== */
  {
    m: 'GET',
    p: ['shop', 'merchants'],
    h: () => {
      const d = db();
      const list = d.merchants
        .filter((m) => m.status === 'active')
        .map((m) => {
          const home = d.homeConfig[m.id] || {};
          return {
            id: m.id,
            name: m.name,
            shortName: m.shortName,
            appId: m.appId,
            theme: m.theme,
            slogan: home.slogan || '',
            intro: home.intro
              ? { title: home.intro.title, desc: home.intro.desc }
              : { title: m.name, desc: '' },
            banner: (home.banners || [])[0]?.image || ''
          };
        });
      return { list };
    }
  },
  {
    m: 'GET',
    p: ['shop', 'home'],
    h: (ctx) => {
      const d = db();
      const merchant = findMerchant(d, ctx.query.appId);
      if (!merchant) throw httpError(404, '未识别到所属供应商');
      const home = d.homeConfig[merchant.id];
      const recommendProducts = d.products
        .filter(
          (p) =>
            p.merchantId === merchant.id && p.status === 'approved' && p.channelStatus === 'on'
        )
        .sort((a, b) => (b.sales || 0) - (a.sales || 0))
        .slice(0, 6)
        .map((p) => productPublicView(d, p));
      return {
        merchant: clone(merchant),
        homeConfig: clone(home),
        categories: clone(d.categories),
        recommendProducts: clone(recommendProducts),
        announcements: clone(home?.announcements || []),
        promotion: clone(d.config.promotions[merchant.id] || null),
        freightRule: clone(merchant.freight),
        payChannels: {
          zhongbing: !!(
            d.config.zbPayEnabled && d.config.merchantPaySwitch[merchant.id] !== false
          ),
          wxpay: true
        }
      };
    }
  },
  {
    m: 'GET',
    p: ['shop', 'products'],
    h: (ctx) => {
      const d = db();
      const merchant = findMerchant(d, ctx.query.appId);
      if (!merchant) throw httpError(404, '未识别到所属供应商');
      const { keyword = '', categoryId = '', minPrice = '', maxPrice = '', sort = 'default' } =
        ctx.query;
      let list = d.products.filter(
        (p) =>
          p.merchantId === merchant.id && p.status === 'approved' && p.channelStatus === 'on'
      );
      if (categoryId) list = list.filter((p) => p.categoryId === categoryId);
      if (keyword)
        list = list.filter(
          (p) => p.name.includes(keyword) || (p.subtitle || '').includes(keyword)
        );
      if (minPrice !== '') list = list.filter((p) => p.price >= Number(minPrice));
      if (maxPrice !== '') list = list.filter((p) => p.price <= Number(maxPrice));
      if (sort === 'sales') list = list.sort((a, b) => (b.sales || 0) - (a.sales || 0));
      else if (sort === 'priceAsc') list = list.sort((a, b) => a.price - b.price);
      else if (sort === 'priceDesc') list = list.sort((a, b) => b.price - a.price);
      return { list: clone(list.map((p) => productPublicView(d, p))), categories: clone(d.categories) };
    }
  },
  {
    m: 'GET',
    p: ['shop', 'products', ':id'],
    h: (ctx) => {
      const d = db();
      const p = d.products.find((x) => x.id === ctx.params.id);
      if (!p || p.status !== 'approved' || p.channelStatus !== 'on') {
        throw httpError(404, '商品不存在或已下架');
      }
      return { product: productPublicView(d, p) };
    }
  },
  {
    m: 'GET',
    p: ['shop', 'freight'],
    h: (ctx) => {
      const d = db();
      const merchant =
        d.merchants.find((m) => m.id === ctx.query.merchantId) ||
        findMerchant(d, ctx.query.appId);
      if (!merchant) throw httpError(404, '商户不存在');
      return settle(d, merchant, Number(ctx.query.goodsAmount || 0));
    }
  },

  /* ===== 商城（需授权） ===== */
  {
    m: 'GET',
    p: ['shop', 'cart'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const result = cartView(d, ctx.user.uid, null, ctx.query.appId);
      if (!result) throw httpError(400, '缺少 appId');
      return result;
    }
  },
  {
    m: 'POST',
    p: ['shop', 'cart'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const user = shopUser(d, ctx);
      const { productId, spec, qty = 1 } = ctx.body || {};
      const p = d.products.find((x) => x.id === productId);
      if (!p) throw httpError(404, '商品不存在');
      if (p.merchantId !== user.merchantId)
        throw httpError(400, '该商品不属于当前供应商');
      if (p.status !== 'approved' || p.channelStatus !== 'on')
        throw httpError(400, '商品已下架');
      const price = specPrice(p, spec || (((p.specs || [])[0] || {}).label ?? ''));
      if (price === null) throw httpError(400, '请选择有效规格');
      if (p.stock <= 0) throw httpError(400, '该商品已售罄');
      const label = spec || p.specs[0].label;
      const exist = d.carts.find(
        (c) => c.userId === user.id && c.productId === p.id && c.spec === label
      );
      const addQty = Math.max(1, Number(qty) || 1);
      if (exist) {
        exist.qty = Math.min(p.stock, exist.qty + addQty);
      } else {
        d.carts.push({
          id: uid('cart'),
          userId: user.id,
          merchantId: p.merchantId,
          productId: p.id,
          spec: label,
          qty: Math.min(p.stock, addQty),
          createdAt: nowISO()
        });
      }
      persist();
      return cartView(d, user.id, p.merchantId);
    }
  },
  {
    m: 'PATCH',
    p: ['shop', 'cart', ':id'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const item = d.carts.find(
        (c) => c.id === ctx.params.id && c.userId === ctx.user.uid
      );
      if (!item) throw httpError(404, '购物车商品不存在');
      const p = d.products.find((x) => x.id === item.productId);
      const qty = Number((ctx.body || {}).qty);
      if (!qty || qty < 1) throw httpError(400, '数量不能小于 1');
      if (p && qty > p.stock)
        throw httpError(400, `库存不足，仅剩 ${p.stock} 件`);
      item.qty = qty;
      persist();
      return { ok: true };
    }
  },
  {
    m: 'DELETE',
    p: ['shop', 'cart'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const ids = Array.isArray((ctx.body || {}).ids) ? ctx.body.ids : [];
      d.carts = d.carts.filter(
        (c) => c.userId !== ctx.user.uid || (ids.length > 0 && !ids.includes(c.id))
      );
      persist();
      return { ok: true };
    }
  },
  {
    m: 'DELETE',
    p: ['shop', 'cart', ':id'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const idx = d.carts.findIndex(
        (c) => c.id === ctx.params.id && c.userId === ctx.user.uid
      );
      if (idx >= 0) d.carts.splice(idx, 1);
      persist();
      return { ok: true };
    }
  },
  {
    m: 'GET',
    p: ['shop', 'addresses'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      return { list: clone(d.addresses.filter((a) => a.userId === ctx.user.uid)) };
    }
  },
  {
    m: 'POST',
    p: ['shop', 'addresses'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const { name, phone, region, detail, isDefault } = ctx.body || {};
      if (!name || !phone || !region || !detail)
        throw httpError(400, '请完整填写地址信息');
      const list = d.addresses.filter((a) => a.userId === ctx.user.uid);
      const address = {
        id: uid('addr'),
        userId: ctx.user.uid,
        name,
        phone,
        region,
        detail,
        isDefault: !!isDefault || list.length === 0
      };
      if (address.isDefault) list.forEach((a) => (a.isDefault = false));
      d.addresses.push(address);
      persist();
      return { address: clone(address) };
    }
  },
  {
    m: 'PUT',
    p: ['shop', 'addresses', ':id'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const address = d.addresses.find(
        (a) => a.id === ctx.params.id && a.userId === ctx.user.uid
      );
      if (!address) throw httpError(404, '地址不存在');
      const { name, phone, region, detail, isDefault } = ctx.body || {};
      Object.assign(address, {
        name: name ?? address.name,
        phone: phone ?? address.phone,
        region: region ?? address.region,
        detail: detail ?? address.detail
      });
      if (isDefault) {
        d.addresses
          .filter((a) => a.userId === ctx.user.uid)
          .forEach((a) => (a.isDefault = a.id === address.id));
      }
      persist();
      return { address: clone(address) };
    }
  },
  {
    m: 'DELETE',
    p: ['shop', 'addresses', ':id'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      d.addresses = d.addresses.filter(
        (a) => !(a.id === ctx.params.id && a.userId === ctx.user.uid)
      );
      persist();
      return { ok: true };
    }
  },
  {
    m: 'POST',
    p: ['shop', 'orders'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const user = shopUser(d, ctx);
      const { items = [], addressId, remark = '' } = ctx.body || {};
      const address = d.addresses.find(
        (a) => a.id === addressId && a.userId === user.id
      );
      if (!address) throw httpError(400, '请选择收货地址');
      if (!Array.isArray(items) || items.length === 0)
        throw httpError(400, '订单商品不能为空');
      const merchantId =
        (items[0] || {}).merchantId ||
        ((d.products.find((x) => x.id === items[0].productId) || {}).merchantId);
      const merchant = d.merchants.find((m) => m.id === merchantId);
      if (!merchant || merchant.id !== user.merchantId)
        throw httpError(400, '商品不属于当前供应商');
      const orderItems = [];
      for (const raw of items) {
        const p = d.products.find((x) => x.id === raw.productId);
        if (!p)
          throw httpError(400, '存在已失效商品，请返回购物车刷新');
        if (p.merchantId !== merchant.id)
          throw httpError(400, '不同供应商商品需分开下单');
        if (p.status !== 'approved' || p.channelStatus !== 'on')
          throw httpError(400, `${p.name} 已下架`);
        const qty = Math.max(1, Number(raw.qty) || 1);
        const specLabel = raw.spec || ((p.specs || [])[0] || {}).label || '标准装';
        const price = specPrice(p, specLabel);
        if (price === null) throw httpError(400, `${p.name} 规格已失效`);
        if (p.stock < qty)
          throw httpError(400, `${p.name} 库存不足，仅剩 ${p.stock} 件`);
        orderItems.push({
          productId: p.id,
          name: p.name,
          image: (p.images || [])[0] || '',
          spec: specLabel,
          price,
          qty
        });
      }
      const goodsAmount = money(orderItems.reduce((s, i) => s + i.price * i.qty, 0));
      const totals = settle(d, merchant, goodsAmount);
      const order = {
        id: uid('o'),
        orderNo: `ZB${dateKey(0).replaceAll('-', '')}${String(nextSeq(d)).slice(-4)}`,
        merchantId: merchant.id,
        userId: user.id,
        items: orderItems,
        goodsAmount,
        freight: totals.freight,
        discount: totals.discount,
        payAmount: totals.payAmount,
        payChannel: '',
        status: 'pending_pay',
        address: {
          name: address.name,
          phone: address.phone,
          region: address.region,
          detail: address.detail
        },
        remark,
        logistics: null,
        paidAt: null,
        shippedAt: null,
        finishedAt: null,
        refundId: null,
        createdAt: nowISO()
      };
      d.orders.unshift(order);
      d.carts = d.carts.filter(
        (c) =>
          !(
            c.userId === user.id &&
            orderItems.some((i) => i.productId === c.productId && i.spec === c.spec)
          )
      );
      persist();
      return { order: clone(order) };
    }
  },
  {
    m: 'GET',
    p: ['shop', 'orders'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const { status = 'all', appId } = ctx.query;
      const merchant = appId ? findMerchant(d, appId) : null;
      let list = d.orders.filter((o) => o.userId === ctx.user.uid);
      if (merchant) list = list.filter((o) => o.merchantId === merchant.id);
      if (status !== 'all') list = list.filter((o) => o.status === status);
      list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return {
        list: clone(
          list.map((o) => ({
            ...o,
            merchantName: merchantName(d, o.merchantId),
            refund: o.refundId ? d.refunds.find((r) => r.id === o.refundId) : null
          }))
        )
      };
    }
  },
  {
    m: 'GET',
    p: ['shop', 'orders', ':id'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const order = d.orders.find(
        (o) => o.id === ctx.params.id && o.userId === ctx.user.uid
      );
      if (!order) throw httpError(404, '订单不存在');
      const merchant = d.merchants.find((m) => m.id === order.merchantId) || {};
      return {
        order: {
          ...clone(order),
          merchantName: merchant.shortName || '',
          merchantPhone: merchant.phone || '',
          refund: order.refundId
            ? clone(d.refunds.find((r) => r.id === order.refundId))
            : null
        }
      };
    }
  },
  {
    m: 'POST',
    p: ['shop', 'orders', ':id', 'pay'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const order = d.orders.find(
        (o) => o.id === ctx.params.id && o.userId === ctx.user.uid
      );
      if (!order) throw httpError(404, '订单不存在');
      if (order.status !== 'pending_pay')
        throw httpError(400, '订单当前状态不可支付');
      const channel = (ctx.body || {}).channel === 'wxpay' ? 'wxpay' : 'zhongbing';
      const merchant = d.merchants.find((m) => m.id === order.merchantId);
      const zbSwitch =
        d.config.zbPayEnabled && d.config.merchantPaySwitch[merchant.id] !== false;
      if (channel === 'zhongbing' && !zbSwitch) {
        throw httpError(400, '该供应商已关闭中兵收银链路，请选择微信支付');
      }
      for (const item of order.items) {
        const p = d.products.find((x) => x.id === item.productId);
        if (!p || p.stock < item.qty) {
          throw httpError(400, `${item.name} 库存不足，支付失败`);
        }
      }
      order.items.forEach((item) => {
        const p = d.products.find((x) => x.id === item.productId);
        p.stock = Math.max(0, p.stock - item.qty);
        p.sales = (p.sales || 0) + item.qty;
      });
      order.status = 'pending_ship';
      order.payChannel = channel;
      order.paidAt = nowISO();
      persist();
      return { order: clone(order) };
    }
  },
  {
    m: 'POST',
    p: ['shop', 'orders', ':id', 'cancel'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const order = d.orders.find(
        (o) => o.id === ctx.params.id && o.userId === ctx.user.uid
      );
      if (!order) throw httpError(404, '订单不存在');
      if (order.status !== 'pending_pay')
        throw httpError(400, '当前订单不可取消');
      order.status = 'cancelled';
      persist();
      return { order: clone(order) };
    }
  },
  {
    m: 'POST',
    p: ['shop', 'orders', ':id', 'confirm'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const order = d.orders.find(
        (o) => o.id === ctx.params.id && o.userId === ctx.user.uid
      );
      if (!order) throw httpError(404, '订单不存在');
      if (order.status !== 'pending_receive')
        throw httpError(400, '当前订单不可确认收货');
      order.status = 'completed';
      order.finishedAt = nowISO();
      persist();
      return { order: clone(order) };
    }
  },
  {
    m: 'POST',
    p: ['shop', 'orders', ':id', 'refund'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const order = d.orders.find(
        (o) => o.id === ctx.params.id && o.userId === ctx.user.uid
      );
      if (!order) throw httpError(404, '订单不存在');
      if (!['pending_ship', 'pending_receive', 'completed'].includes(order.status)) {
        throw httpError(400, '当前订单状态不支持申请退款');
      }
      const reason = String((ctx.body || {}).reason || '').trim();
      if (!reason) throw httpError(400, '请填写退款原因');
      const amount = money(Number((ctx.body || {}).amount) || order.payAmount);
      if (amount <= 0 || amount > order.payAmount) {
        throw httpError(400, '退款金额需大于 0 且不超过实付金额');
      }
      const refund = {
        id: uid('r'),
        orderId: order.id,
        orderNo: order.orderNo,
        merchantId: order.merchantId,
        userId: order.userId,
        amount,
        reason,
        type: '仅退款',
        status: 'pending',
        createdAt: nowISO(),
        handledAt: null,
        remark: '',
        timeline: [{ time: nowISO(), text: '买家发起退款申请，等待商家处理' }]
      };
      d.refunds.unshift(refund);
      order.refundId = refund.id;
      order.status = 'refunding';
      persist();
      return { refund: clone(refund), order: clone(order) };
    }
  },
  {
    m: 'GET',
    p: ['shop', 'refunds'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const list = d.refunds
        .filter((r) => r.userId === ctx.user.uid)
        .map((r) => ({
          ...r,
          merchantName: merchantName(d, r.merchantId)
        }));
      return { list: clone(list) };
    }
  },
  {
    m: 'GET',
    p: ['shop', 'profile', 'summary'],
    h: (ctx) => {
      requireShopUser(ctx);
      const d = db();
      const orders = d.orders.filter((o) => o.userId === ctx.user.uid);
      const count = (s) => orders.filter((o) => o.status === s).length;
      return {
        pendingPay: count('pending_pay'),
        pendingShip: count('pending_ship'),
        pendingReceive: count('pending_receive'),
        refunding: orders.filter((o) => ['refunding', 'refunded'].includes(o.status)).length,
        refundPending: d.refunds.filter(
          (r) => r.userId === ctx.user.uid && r.status === 'pending'
        ).length,
        cartCount: d.carts
          .filter((c) => c.userId === ctx.user.uid)
          .reduce((s, c) => s + c.qty, 0),
        couponCount: 3
      };
    }
  },

  /* ===== 管理后台 ===== */
  {
    m: 'GET',
    p: ['admin', 'merchants'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const list = d.merchants.map((m) => {
        const products = d.products.filter((p) => p.merchantId === m.id);
        const orders = d.orders.filter((o) => o.merchantId === m.id);
        const paid = orders.filter((o) => !['pending_pay', 'cancelled'].includes(o.status));
        return {
          ...m,
          productCount: products.length,
          orderCount: orders.length,
          salesAmount: money(paid.reduce((s, o) => s + o.payAmount, 0)),
          pendingAudits: d.audits.filter(
            (a) => a.merchantId === m.id && a.status === 'pending'
          ).length
        };
      });
      return { list: clone(list) };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'merchants'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const { name, shortName, subject, contact, phone, appId, settlement } = ctx.body || {};
      if (!name || !appId) throw httpError(400, '商户名称与 AppID 不能为空');
      if (d.merchants.some((m) => m.appId === appId))
        throw httpError(400, 'AppID 已存在');
      const id = uid('m');
      const merchant = {
        id,
        name,
        shortName: shortName || name,
        appId,
        subject: subject || name,
        contact: contact || '',
        phone: phone || '',
        status: 'active',
        settlement: settlement || { bank: '', account: '', cycle: 'T+1', rate: 0.6 },
        theme: { primary: '#1677ff' },
        freight: { base: 8, freeOver: 99 },
        createdAt: nowISO()
      };
      d.merchants.push(merchant);
      d.homeConfig[id] = {
        themeColor: '#1677ff',
        slogan: '健康好物 · 优选直供',
        banners: [],
        announcements: [],
        intro: {
          title: shortName || name,
          desc: '专注健康好物供应，为您提供优质服务。',
          tags: ['品质保障'],
          stats: [],
          image: ''
        }
      };
      d.config.merchantPaySwitch[id] = true;
      d.config.freight[id] = merchant.freight;
      d.config.promotions[id] = { threshold: 99, reduce: 5, label: '满 99 减 5' };
      addLog(d, '平台超管', '商户与权限', '新增商户', name, `AppID：${appId}`);
      persist();
      return { merchant: clone(merchant) };
    }
  },
  {
    m: 'PUT',
    p: ['admin', 'merchants', ':id'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const merchant = d.merchants.find((m) => m.id === ctx.params.id);
      if (!merchant) throw httpError(404, '商户不存在');
      const { name, shortName, subject, contact, phone, settlement, freight } =
        ctx.body || {};
      Object.assign(merchant, {
        name: name ?? merchant.name,
        shortName: shortName ?? merchant.shortName,
        subject: subject ?? merchant.subject,
        contact: contact ?? merchant.contact,
        phone: phone ?? merchant.phone
      });
      if (settlement) merchant.settlement = { ...merchant.settlement, ...settlement };
      if (freight) {
        merchant.freight = { ...merchant.freight, ...freight };
        d.config.freight[merchant.id] = merchant.freight;
      }
      addLog(d, '平台超管', '商户与权限', '编辑商户', merchant.name, '更新商户档案与结算信息');
      persist();
      return { merchant: clone(merchant) };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'merchants', ':id', 'status'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const merchant = d.merchants.find((m) => m.id === ctx.params.id);
      if (!merchant) throw httpError(404, '商户不存在');
      merchant.status = (ctx.body || {}).status === 'disabled' ? 'disabled' : 'active';
      addLog(
        d,
        '平台超管',
        '商户与权限',
        '变更商户状态',
        merchant.name,
        merchant.status === 'active' ? '启用商户' : '停用商户'
      );
      persist();
      return { merchant: clone(merchant) };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'roles'],
    h: (ctx) => {
      requireSuper(ctx);
      return { list: clone(db().roles) };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'roles'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const { name, desc, permissions, dataScope } = ctx.body || {};
      if (!name) throw httpError(400, '角色名称不能为空');
      const role = {
        id: uid('role'),
        name,
        desc: desc || '',
        permissions: Array.isArray(permissions) ? permissions : [],
        dataScope: dataScope === 'own' ? 'own' : 'all',
        builtIn: false
      };
      d.roles.push(role);
      addLog(
        d,
        '平台超管',
        '商户与权限',
        '新增角色',
        name,
        `数据范围：${role.dataScope === 'all' ? '全部数据' : '本商户数据'}`
      );
      persist();
      return { role: clone(role) };
    }
  },
  {
    m: 'PUT',
    p: ['admin', 'roles', ':id'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const role = d.roles.find((r) => r.id === ctx.params.id);
      if (!role) throw httpError(404, '角色不存在');
      if (role.builtIn) throw httpError(400, '内置角色不可修改');
      const { name, desc, permissions, dataScope } = ctx.body || {};
      Object.assign(role, {
        name: name ?? role.name,
        desc: desc ?? role.desc,
        permissions: Array.isArray(permissions) ? permissions : role.permissions,
        dataScope: dataScope ?? role.dataScope
      });
      addLog(d, '平台超管', '商户与权限', '编辑角色', role.name, '更新角色菜单与数据权限');
      persist();
      return { role: clone(role) };
    }
  },
  {
    m: 'DELETE',
    p: ['admin', 'roles', ':id'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const role = d.roles.find((r) => r.id === ctx.params.id);
      if (!role) throw httpError(404, '角色不存在');
      if (role.builtIn) throw httpError(400, '内置角色不可删除');
      d.roles = d.roles.filter((r) => r.id !== ctx.params.id);
      addLog(d, '平台超管', '商户与权限', '删除角色', role.name, '删除自定义角色');
      persist();
      return { ok: true };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'logs'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const { module = '', keyword = '' } = ctx.query;
      let list = [...d.logs].sort((a, b) => new Date(b.time) - new Date(a.time));
      if (module) list = list.filter((l) => l.module === module);
      if (keyword)
        list = list.filter(
          (l) =>
            l.operator.includes(keyword) ||
            l.action.includes(keyword) ||
            l.target.includes(keyword) ||
            (l.detail || '').includes(keyword)
        );
      return { list: clone(list) };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'products'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const { merchantId = '', source = '', status = '', channelStatus = '', keyword = '' } =
        ctx.query;
      let list = [...d.products];
      const scope = scopeOf(ctx.user);
      if (scope) list = list.filter((p) => p.merchantId === scope);
      else if (merchantId) list = list.filter((p) => p.merchantId === merchantId);
      if (source) list = list.filter((p) => p.source === source);
      if (status) list = list.filter((p) => p.status === status);
      if (channelStatus) list = list.filter((p) => p.channelStatus === channelStatus);
      if (keyword) list = list.filter((p) => p.name.includes(keyword));
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return {
        list: clone(list.map((p) => productViewAdmin(d, p))),
        merchants: clone(d.merchants.map((m) => ({ id: m.id, name: m.name }))),
        categories: clone(d.categories)
      };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'products'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const body = ctx.body || {};
      const scope = scopeOf(ctx.user);
      const merchantId = scope || body.merchantId;
      if (!merchantId) throw httpError(400, '请选择所属商户');
      if (!body.name || !body.price)
        throw httpError(400, '商品名称与价格不能为空');
      const product = {
        id: uid('p'),
        name: body.name,
        subtitle: body.subtitle || '',
        categoryId: body.categoryId || 'c1',
        merchantId,
        source: 'local',
        price: Number(body.price) || 0,
        originPrice: Number(body.originPrice) || 0,
        stock: Number(body.stock) || 0,
        sales: 0,
        unit: body.unit || '件',
        images: body.images?.length ? body.images : [],
        specs: body.specs?.length ? body.specs : [{ label: '标准装', delta: 0 }],
        description: body.description || '',
        status: body.submit ? 'pending' : 'draft',
        channelStatus: 'off',
        version: 1,
        mirrorVersion: '',
        mirrorRefId: null,
        createdAt: nowISO()
      };
      d.products.unshift(product);
      if (body.submit) createAudit(d, product, merchantId);
      addLog(
        d,
        ctx.user.role === 'super' ? '平台超管' : '供应商运营',
        '商品中心',
        body.submit ? '新增并提交审核' : '新增本地商品',
        product.name,
        `商户：${merchantName(d, merchantId)}`
      );
      persist();
      return { product: productViewAdmin(d, product) };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'products', 'batch-status'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const { ids = [], channelStatus } = ctx.body || {};
      if (!['on', 'off'].includes(channelStatus))
        throw httpError(400, '批量操作类型错误');
      let changed = 0;
      let skipped = 0;
      ids.forEach((id) => {
        const p = d.products.find((x) => x.id === id);
        if (!p || !inScope(ctx.user, p.merchantId)) {
          skipped += 1;
          return;
        }
        if (channelStatus === 'on' && p.status !== 'approved') {
          skipped += 1;
          return;
        }
        p.channelStatus = channelStatus;
        changed += 1;
      });
      addLog(
        d,
        ctx.user.role === 'super' ? '平台超管' : '供应商运营',
        '商品中心',
        channelStatus === 'on' ? '批量上架' : '批量下架',
        `${changed} 条商品`,
        `跳过 ${skipped} 条不符合条件商品`
      );
      persist();
      return { changed, skipped };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'products', ':id', 'clone'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const source = d.products.find((p) => p.id === ctx.params.id);
      if (!source || !inScope(ctx.user, source.merchantId))
        throw httpError(404, '商品不存在');
      if (source.source !== 'zhongbing')
        throw httpError(400, '仅中兵镜像商品支持另存本地版本');
      const copy = {
        ...clone(source),
        id: uid('p'),
        source: 'local',
        mirrorRefId: source.id,
        mirrorVersion: source.mirrorVersion,
        version: 1,
        status: 'pending',
        channelStatus: 'off',
        sales: 0,
        createdAt: nowISO()
      };
      d.products.unshift(copy);
      createAudit(d, copy, copy.merchantId);
      addLog(
        d,
        ctx.user.role === 'super' ? '平台超管' : '供应商运营',
        '商品中心',
        '镜像另存本地版本',
        source.name,
        '生成本地版本并提交平台审核'
      );
      persist();
      return { product: productViewAdmin(d, copy) };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'products', ':id'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const p = d.products.find((x) => x.id === ctx.params.id);
      if (!p || !inScope(ctx.user, p.merchantId))
        throw httpError(404, '商品不存在');
      return { product: productViewAdmin(d, p) };
    }
  },
  {
    m: 'PUT',
    p: ['admin', 'products', ':id'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const product = d.products.find((p) => p.id === ctx.params.id);
      if (!product || !inScope(ctx.user, product.merchantId))
        throw httpError(404, '商品不存在');
      if (product.source === 'zhongbing') {
        throw httpError(400, '中兵镜像商品只读，如需修改请使用「另存本地版本」');
      }
      const body = ctx.body || {};
      ['name', 'subtitle', 'categoryId', 'unit', 'description', 'channelStatus'].forEach(
        (f) => {
          if (body[f] !== undefined) product[f] = body[f];
        }
      );
      ['price', 'originPrice', 'stock'].forEach((f) => {
        if (body[f] !== undefined) product[f] = Number(body[f]) || 0;
      });
      if (body.images) product.images = body.images;
      if (body.specs) product.specs = body.specs;
      product.version = (product.version || 1) + 1;
      if (body.submit) {
        product.status = 'pending';
        createAudit(d, product, product.merchantId);
      }
      addLog(
        d,
        ctx.user.role === 'super' ? '平台超管' : '供应商运营',
        '商品中心',
        body.submit ? '更新并提交审核' : '更新商品',
        product.name,
        `版本号 v${product.version}`
      );
      persist();
      return { product: productViewAdmin(d, product) };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'audits'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const { status = 'pending', merchantId = '', keyword = '' } = ctx.query;
      let list = [...d.audits];
      const scope = scopeOf(ctx.user);
      if (scope) list = list.filter((a) => a.merchantId === scope);
      else if (merchantId) list = list.filter((a) => a.merchantId === merchantId);
      if (status && status !== 'all') list = list.filter((a) => a.status === status);
      let rows = list.map((a) => {
        const product = d.products.find((p) => p.id === a.productId);
        const pendingHours =
          a.status === 'pending'
            ? (Date.now() - new Date(a.submittedAt).getTime()) / 3600000
            : 0;
        return {
          ...a,
          product: product || null,
          merchantName: merchantName(d, a.merchantId),
          pendingHours: Math.round(pendingHours * 10) / 10,
          overdue: pendingHours >= 24
        };
      });
      if (keyword)
        rows = rows.filter(
          (r) =>
            ((r.product || {}).name || '').includes(keyword) ||
            r.merchantName.includes(keyword)
        );
      rows.sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (b.status === 'pending' && a.status !== 'pending') return 1;
        return new Date(b.submittedAt) - new Date(a.submittedAt);
      });
      return { list: clone(rows) };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'audits', ':id', 'diff'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const audit = d.audits.find((a) => a.id === ctx.params.id);
      if (!audit || !inScope(ctx.user, audit.merchantId))
        throw httpError(404, '审核记录不存在');
      const local = d.products.find((p) => p.id === audit.productId);
      const mirror = local?.mirrorRefId
        ? d.products.find((p) => p.id === local.mirrorRefId)
        : null;
      if (!(local && mirror)) {
        return { local: clone(local), mirror: null, diffs: [] };
      }
      const map = [
        ['name', '商品名称'],
        ['price', '销售价'],
        ['stock', '库存'],
        ['unit', '单位'],
        ['subtitle', '副标题'],
        ['description', '商品描述']
      ];
      const diffs = map.map(([field, label]) => ({
        field,
        label,
        zb: mirror[field],
        local: local[field],
        same: String(mirror[field] ?? '') === String(local[field] ?? '')
      }));
      diffs.push({
        field: 'images',
        label: '主图数量',
        zb: (mirror.images || []).length,
        local: (local.images || []).length,
        same: (mirror.images || []).length === (local.images || []).length
      });
      diffs.push({
        field: 'channelStatus',
        label: '渠道状态',
        zb: mirror.channelStatus === 'on' ? '上架' : '下架',
        local: local.channelStatus === 'on' ? '上架' : '下架',
        same: mirror.channelStatus === local.channelStatus
      });
      return { local: clone(local), mirror: clone(mirror), diffs };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'audits', ':id', 'approve'],
    h: (ctx) => auditAction(ctx, 'approve')
  },
  {
    m: 'POST',
    p: ['admin', 'audits', ':id', 'reject'],
    h: (ctx) => auditAction(ctx, 'reject')
  },
  {
    m: 'POST',
    p: ['admin', 'audits', 'batch'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const { ids = [], action, reason = '' } = ctx.body || {};
      if (!['approve', 'reject'].includes(action))
        throw httpError(400, '操作类型错误');
      if (action === 'reject' && !String(reason).trim())
        throw httpError(400, '请填写驳回原因');
      let changed = 0;
      ids.forEach((id) => {
        const audit = d.audits.find((a) => a.id === id);
        if (!audit || audit.status !== 'pending' || !inScope(ctx.user, audit.merchantId))
          return;
        const product = d.products.find((p) => p.id === audit.productId);
        if (!product) return;
        audit.status = action === 'approve' ? 'approved' : 'rejected';
        audit.rejectReason = action === 'reject' ? reason : '';
        audit.auditor = ctx.user.role === 'super' ? '平台超管' : '供应商运营';
        audit.auditedAt = nowISO();
        product.status = action === 'approve' ? 'approved' : 'rejected';
        product.channelStatus = action === 'approve' ? 'on' : 'off';
        changed += 1;
      });
      addLog(
        d,
        ctx.user.role === 'super' ? '平台超管' : '供应商运营',
        '商品审核',
        action === 'approve' ? '批量审核通过' : '批量审核驳回',
        `${changed} 条商品`,
        reason
      );
      persist();
      return { changed };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'orders', 'export'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const { merchantId = '', status = '', channel = '', keyword = '' } = ctx.query;
      let list = [...d.orders];
      const scope = scopeOf(ctx.user);
      if (scope) list = list.filter((o) => o.merchantId === scope);
      else if (merchantId) list = list.filter((o) => o.merchantId === merchantId);
      if (status && status !== 'all') list = list.filter((o) => o.status === status);
      if (channel) list = list.filter((o) => o.payChannel === channel);
      if (keyword)
        list = list.filter(
          (o) =>
            o.orderNo.includes(keyword) ||
            o.address.name.includes(keyword) ||
            o.address.phone.includes(keyword)
        );
      const statusMap = {
        pending_pay: '待付款',
        pending_ship: '待发货',
        pending_receive: '待收货',
        completed: '已完成',
        cancelled: '已取消',
        refunding: '退款中',
        refunded: '已退款'
      };
      const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
      const rows = [
        ['订单号', '商户', '支付通道', '订单状态', '商品件数', '实付金额', '下单时间', '收货人', '联系电话', '收货地址']
          .map(esc)
          .join(',')
      ];
      list.forEach((o) => {
        rows.push(
          [
            o.orderNo,
            merchantName(d, o.merchantId),
            o.payChannel === 'zhongbing'
              ? '中兵收银'
              : o.payChannel === 'wxpay'
              ? '微信支付'
              : '未支付',
            statusMap[o.status] || o.status,
            o.items.reduce((s, i) => s + i.qty, 0),
            o.payAmount.toFixed(2),
            new Date(o.createdAt).toLocaleString('zh-CN'),
            o.address.name,
            o.address.phone,
            `${o.address.region} ${o.address.detail}`
          ]
            .map(esc)
            .join(',')
        );
      });
      return '\uFEFF' + rows.join('\r\n');
    }
  },
  {
    m: 'GET',
    p: ['admin', 'orders'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const { merchantId = '', status = '', channel = '', keyword = '', start = '', end = '' } =
        ctx.query;
      let list = [...d.orders];
      const scope = scopeOf(ctx.user);
      if (scope) list = list.filter((o) => o.merchantId === scope);
      else if (merchantId) list = list.filter((o) => o.merchantId === merchantId);
      if (status && status !== 'all') list = list.filter((o) => o.status === status);
      if (channel) list = list.filter((o) => o.payChannel === channel);
      if (keyword)
        list = list.filter(
          (o) =>
            o.orderNo.includes(keyword) ||
            o.address.name.includes(keyword) ||
            o.address.phone.includes(keyword)
        );
      if (start) list = list.filter((o) => new Date(o.createdAt) >= new Date(start));
      if (end)
        list = list.filter((o) => new Date(o.createdAt) <= new Date(`${end}T23:59:59`));
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return {
        list: clone(list.map((o) => orderViewAdmin(d, o))),
        merchants: clone(d.merchants.map((m) => ({ id: m.id, name: m.name }))),
        summary: {
          total: list.length,
          amount: money(
            list.reduce((s, o) => s + (o.payChannel ? o.payAmount : 0), 0)
          )
        }
      };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'orders', ':id'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const o = d.orders.find((x) => x.id === ctx.params.id);
      if (!o || !inScope(ctx.user, o.merchantId))
        throw httpError(404, '订单不存在');
      return { order: orderViewAdmin(d, o) };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'orders', ':id', 'ship'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const order = d.orders.find((o) => o.id === ctx.params.id);
      if (!order || !inScope(ctx.user, order.merchantId))
        throw httpError(404, '订单不存在');
      if (order.status !== 'pending_ship')
        throw httpError(400, '仅待发货订单可发货');
      const { company, no } = ctx.body || {};
      if (!company || !no) throw httpError(400, '请填写物流公司与运单号');
      order.logistics = {
        company,
        no,
        tracks: [{ time: nowISO(), desc: `【${company}】商家已发货，运单号 ${no}` }]
      };
      order.status = 'pending_receive';
      order.shippedAt = nowISO();
      addLog(
        d,
        ctx.user.role === 'super' ? '平台超管' : '供应商运营',
        '订单售后',
        '订单发货',
        order.orderNo,
        `${company} ${no}`
      );
      persist();
      return { order: orderViewAdmin(d, order) };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'orders', ':id', 'refund'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const order = d.orders.find((o) => o.id === ctx.params.id);
      if (!order || !inScope(ctx.user, order.merchantId))
        throw httpError(404, '订单不存在');
      if (!['pending_ship', 'pending_receive', 'completed'].includes(order.status)) {
        throw httpError(400, '当前订单状态不支持发起退款');
      }
      if (
        order.refundId &&
        d.refunds.find((r) => r.id === order.refundId)?.status === 'pending'
      ) {
        throw httpError(400, '该订单已有处理中的退款申请');
      }
      const reason =
        String((ctx.body || {}).reason || '').trim() || '平台发起退款';
      const amount = money(Number((ctx.body || {}).amount) || order.payAmount);
      if (amount <= 0 || amount > order.payAmount)
        throw httpError(400, '退款金额不合法');
      const refund = {
        id: uid('r'),
        orderId: order.id,
        orderNo: order.orderNo,
        merchantId: order.merchantId,
        userId: order.userId,
        amount,
        reason,
        type: '仅退款',
        status: 'pending',
        createdAt: nowISO(),
        handledAt: null,
        remark: '',
        source: 'platform',
        timeline: [{ time: nowISO(), text: '平台发起退款，等待审核处理' }]
      };
      d.refunds.unshift(refund);
      order.refundId = refund.id;
      order.status = 'refunding';
      addLog(
        d,
        ctx.user.role === 'super' ? '平台超管' : '供应商运营',
        '订单售后',
        '发起退款',
        order.orderNo,
        `退款金额 ¥${amount.toFixed(2)}，原因：${reason}`
      );
      persist();
      return { refund: clone(refund), order: orderViewAdmin(d, order) };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'refunds'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const { status = '', merchantId = '' } = ctx.query;
      let list = [...d.refunds];
      const scope = scopeOf(ctx.user);
      if (scope) list = list.filter((r) => r.merchantId === scope);
      else if (merchantId) list = list.filter((r) => r.merchantId === merchantId);
      if (status && status !== 'all') list = list.filter((r) => r.status === status);
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return {
        list: clone(
          list.map((r) => {
            const order = d.orders.find((o) => o.id === r.orderId);
            return {
              ...r,
              merchantName: merchantName(d, r.merchantId),
              buyerName:
                (d.shopUsers.find((u) => u.id === r.userId) || {}).nickname || '-',
              order: order || null
            };
          })
        )
      };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'refunds', ':id', 'handle'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const refund = d.refunds.find((r) => r.id === ctx.params.id);
      if (!refund || !inScope(ctx.user, refund.merchantId))
        throw httpError(404, '退款单不存在');
      if (refund.status !== 'pending')
        throw httpError(400, '该退款单已处理');
      const { action, remark = '' } = ctx.body || {};
      if (!['approve', 'reject'].includes(action))
        throw httpError(400, '操作类型错误');
      const order = d.orders.find((o) => o.id === refund.orderId);
      refund.status = action === 'approve' ? 'done' : 'rejected';
      refund.remark = remark;
      refund.handledAt = nowISO();
      refund.timeline.push({
        time: nowISO(),
        text:
          action === 'approve'
            ? '审核通过，退款已原路退回'
            : `审核驳回：${remark || '不符合退款条件'}`
      });
      if (order) {
        if (action === 'approve') {
          order.status = 'refunded';
        } else {
          order.status = order.finishedAt
            ? 'completed'
            : order.shippedAt
            ? 'pending_receive'
            : 'pending_ship';
        }
      }
      addLog(
        d,
        ctx.user.role === 'super' ? '平台超管' : '供应商运营',
        '订单售后',
        action === 'approve' ? '退款审核通过' : '退款审核驳回',
        refund.orderNo,
        `金额 ¥${refund.amount.toFixed(2)}${remark ? '，备注：' + remark : ''}`
      );
      persist();
      return { refund: clone(refund) };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'reports', 'overview'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const scope = scopeOf(ctx.user);
      const recs = d.reconciliation.filter((r) => !scope || r.merchantId === scope);
      const todayRecs = recs.filter((r) => r.date === dateKey(0));
      const orderList = d.orders.filter((o) => !scope || o.merchantId === scope);
      const refundList = d.refunds.filter((r) => !scope || r.merchantId === scope);
      const pendingAudits = d.audits.filter(
        (a) => a.status === 'pending' && (!scope || a.merchantId === scope)
      );
      const diffTickets = recs.filter(
        (r) => r.status === 'diff' && (!r.ticket || r.ticket.status !== 'closed')
      );
      const trend = [];
      for (let day = 6; day >= 0; day--) {
        const date = dateKey(day);
        const dayRecs = recs.filter((r) => r.date === date);
        trend.push({
          date,
          sales: money(dayRecs.reduce((s, r) => s + r.payAmount, 0)),
          orders: dayRecs.reduce((s, r) => s + r.orderCount, 0)
        });
      }
      const hotMap = {};
      orderList.forEach((o) => {
        o.items.forEach((i) => {
          if (!hotMap[i.productId])
            hotMap[i.productId] = { productId: i.productId, name: i.name, qty: 0, amount: 0 };
          hotMap[i.productId].qty += i.qty;
          hotMap[i.productId].amount += i.price * i.qty;
        });
      });
      const hotProducts = Object.values(hotMap)
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 5)
        .map((h) => ({ ...h, amount: money(h.amount) }));
      const merchantRank = d.merchants
        .filter((m) => !scope || m.id === scope)
        .map((m) => {
          const mRecs = d.reconciliation.filter((r) => r.merchantId === m.id);
          return {
            merchantId: m.id,
            name: m.shortName,
            sales: money(mRecs.reduce((s, r) => s + r.payAmount, 0)),
            orders: mRecs.reduce((s, r) => s + r.orderCount, 0)
          };
        })
        .sort((a, b) => b.sales - a.sales);
      const channelSplit = ['zhongbing', 'wxpay'].map((ch) => ({
        channel: ch,
        label: ch === 'zhongbing' ? '中兵收银' : '微信支付',
        amount: money(recs.filter((r) => r.channel === ch).reduce((s, r) => s + r.payAmount, 0)),
        orders: recs.filter((r) => r.channel === ch).reduce((s, r) => s + r.orderCount, 0)
      }));
      const recentOrders = [...orderList]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 6)
        .map((o) => orderViewAdmin(d, o));
      return {
        cards: {
          todaySales: money(todayRecs.reduce((s, r) => s + r.payAmount, 0)),
          todayOrders: todayRecs.reduce((s, r) => s + r.orderCount, 0),
          pendingAudits: pendingAudits.length,
          overdueAudits: pendingAudits.filter(
            (a) => Date.now() - new Date(a.submittedAt).getTime() >= 24 * 3600 * 1000
          ).length,
          diffTickets: diffTickets.length,
          refundPending: refundList.filter((r) => r.status === 'pending').length,
          refundTotal: money(refundList.reduce((s, r) => s + r.amount, 0)),
          productCount: d.products.filter((p) => !scope || p.merchantId === scope).length,
          merchantCount: d.merchants.length,
          syncRate: (() => {
            const stats = d.syncStats;
            const total = stats.reduce((s, x) => s + x.total, 0);
            const success = stats.reduce((s, x) => s + x.success, 0);
            return total ? Math.round((success / total) * 1000) / 10 : 0;
          })()
        },
        trend,
        hotProducts,
        merchantRank,
        channelSplit,
        recentOrders
      };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'reports', 'sync'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const stats = [...d.syncStats].sort((a, b) => b.date.localeCompare(a.date));
      const total = stats.reduce((s, x) => s + x.total, 0);
      const success = stats.reduce((s, x) => s + x.success, 0);
      const fail = stats.reduce((s, x) => s + x.fail, 0);
      return {
        stats: clone(stats),
        summary: {
          total,
          success,
          fail,
          rate: total ? Math.round((success / total) * 1000) / 10 : 0
        }
      };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'reconciliation'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const { date = '', status = '', merchantId = '' } = ctx.query;
      const scope = scopeOf(ctx.user);
      let list = [...d.reconciliation];
      if (scope) list = list.filter((r) => r.merchantId === scope);
      else if (merchantId) list = list.filter((r) => r.merchantId === merchantId);
      if (date) list = list.filter((r) => r.date === date);
      if (status && status !== 'all') list = list.filter((r) => r.status === status);
      list.sort((a, b) =>
        a.date === b.date
          ? a.merchantId.localeCompare(b.merchantId)
          : b.date.localeCompare(a.date)
      );
      return {
        list: clone(list.map((r) => ({ ...r, merchantName: merchantName(d, r.merchantId) }))),
        summary: {
          orderAmount: money(list.reduce((s, r) => s + r.orderAmount, 0)),
          payAmount: money(list.reduce((s, r) => s + r.payAmount, 0)),
          diff: money(list.reduce((s, r) => s + r.diff, 0)),
          diffCount: list.filter((r) => r.status === 'diff').length
        }
      };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'reconciliation', 'generate'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const date = (ctx.body || {}).date || dateKey(0);
      if (d.reconciliation.some((r) => r.date === date)) {
        throw httpError(400, `${date} 的对账单已生成`);
      }
      let count = 0;
      d.merchants.forEach((m, mi) => {
        ['zhongbing', 'wxpay'].forEach((channel, ci) => {
          const orderCount = 15 + mi * 6 + ci * 4;
          const orderAmount = money(1200 + mi * 900 + ci * 520 + orderCount * 36.5);
          d.reconciliation.push({
            id: uid('rec'),
            date,
            merchantId: m.id,
            channel,
            orderCount,
            orderAmount,
            payAmount: orderAmount,
            diff: 0,
            status: 'matched',
            ticket: null,
            createdAt: nowISO()
          });
          count += 1;
        });
      });
      addLog(d, '平台超管', '对账与报表', '生成日账单', date, `生成 ${count} 条对账记录`);
      persist();
      return { count };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'reconciliation', ':id', 'assign'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const rec = d.reconciliation.find((r) => r.id === ctx.params.id);
      if (!rec || !inScope(ctx.user, rec.merchantId))
        throw httpError(404, '对账记录不存在');
      const assignee = String((ctx.body || {}).assignee || '').trim();
      if (!assignee) throw httpError(400, '请选择处理人');
      rec.ticket = {
        ...(rec.ticket || { id: uid('tk') }),
        assignee,
        status: 'processing',
        note: (ctx.body || {}).note || ''
      };
      addLog(
        d,
        ctx.user.role === 'super' ? '平台超管' : '供应商运营',
        '对账与报表',
        '差异工单指派',
        `${rec.date} ${merchantName(d, rec.merchantId)}`,
        `指派给 ${assignee}`
      );
      persist();
      return { record: clone({ ...rec, merchantName: merchantName(d, rec.merchantId) }) };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'reconciliation', ':id', 'resolve'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      const rec = d.reconciliation.find((r) => r.id === ctx.params.id);
      if (!rec || !inScope(ctx.user, rec.merchantId))
        throw httpError(404, '对账记录不存在');
      rec.ticket = {
        ...(rec.ticket || { id: uid('tk'), assignee: '' }),
        status: 'closed',
        note: (ctx.body || {}).note || '已核对处理'
      };
      addLog(
        d,
        ctx.user.role === 'super' ? '平台超管' : '供应商运营',
        '对账与报表',
        '差异工单关闭',
        `${rec.date} ${merchantName(d, rec.merchantId)}`,
        rec.ticket.note
      );
      persist();
      return { record: clone({ ...rec, merchantName: merchantName(d, rec.merchantId) }) };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'config'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      return {
        config: clone(d.config),
        merchants: clone(d.merchants.map((m) => ({ id: m.id, name: m.shortName }))),
        logs: clone([...d.configLogs].sort((a, b) => new Date(b.time) - new Date(a.time)))
      };
    }
  },
  {
    m: 'PUT',
    p: ['admin', 'config'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const patch = (ctx.body || {}).config || {};
      const summary = (ctx.body || {}).summary || '更新系统配置';
      const before = {};
      const after = {};
      Object.keys(patch).forEach((key) => {
        before[key] = clone(d.config[key] ?? null);
        after[key] = clone(patch[key]);
        d.config[key] = patch[key];
      });
      d.configLogs.unshift({
        id: uid('cl'),
        module: summary.includes('同步')
          ? '商品同步'
          : summary.includes('支付')
          ? '支付路由'
          : '系统配置',
        operator: '平台超管',
        time: nowISO(),
        summary,
        before,
        after
      });
      addLog(d, '平台超管', '系统配置', '更新配置', '系统配置', summary);
      persist();
      return { config: clone(d.config) };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'config', 'rollback', ':id'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const log = d.configLogs.find((l) => l.id === ctx.params.id);
      if (!log) throw httpError(404, '配置记录不存在');
      const applied = {};
      Object.keys(log.before || {}).forEach((key) => {
        applied[key] = clone(log.before[key]);
        d.config[key] = log.before[key];
      });
      d.configLogs.unshift({
        id: uid('cl'),
        module: log.module,
        operator: '平台超管',
        time: nowISO(),
        summary: `回滚配置：${log.summary}`,
        before: clone(log.after || {}),
        after: applied
      });
      addLog(d, '平台超管', '系统配置', '配置回滚', log.summary, '已恢复至变更前状态');
      persist();
      return { config: clone(d.config) };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'templates'],
    h: (ctx) => {
      requireAdmin(ctx);
      const d = db();
      return {
        list: clone([...d.templates].sort((a, b) => (b.version > a.version ? 1 : -1))),
        authorization: clone(d.authorization)
      };
    }
  },
  {
    m: 'GET',
    p: ['admin', 'authorization'],
    h: () => ({ authorization: clone(db().authorization) })
  },
  {
    m: 'POST',
    p: ['admin', 'templates', 'release'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const { version, remark = '' } = ctx.body || {};
      if (!version) throw httpError(400, '请填写模板版本号');
      if (d.templates.some((t) => t.version === version))
        throw httpError(400, '版本号已存在');
      d.templates.forEach((t) => {
        t.isCurrent = false;
        t.status = t.status === 'draft' ? 'draft' : 'released';
      });
      const template = {
        id: uid('t'),
        version,
        status: 'released',
        releasedAt: nowISO(),
        operator: '平台超管',
        remark,
        isCurrent: true
      };
      d.templates.push(template);
      d.authorization.templateId = template.id;
      d.authorization.templateVersion = version;
      addLog(
        d,
        '平台超管',
        '模板与授权',
        '模板发版',
        `小程序模板 ${version}`,
        remark || '发布新模板版本'
      );
      persist();
      return { template: clone(template) };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'templates', ':id', 'rollback'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      const target = d.templates.find((t) => t.id === ctx.params.id);
      if (!target) throw httpError(404, '模板版本不存在');
      if (target.isCurrent) throw httpError(400, '该版本已是当前版本');
      d.templates.forEach((t) => {
        if (t.isCurrent) {
          t.isCurrent = false;
          if (t.status === 'released') {
            t.status = 'rolled_back';
            t.rolledBackAt = nowISO();
          }
        }
      });
      target.status = 'released';
      target.isCurrent = true;
      target.rolledBackAt = null;
      d.authorization.templateId = target.id;
      d.authorization.templateVersion = target.version;
      addLog(
        d,
        '平台超管',
        '模板与授权',
        '模板回退',
        `小程序模板 ${target.version}`,
        '回退至指定历史版本'
      );
      persist();
      return { template: clone(target) };
    }
  },
  {
    m: 'POST',
    p: ['admin', 'authorization', 'refresh'],
    h: (ctx) => {
      requireSuper(ctx);
      const d = db();
      d.authorization.verifiedAt = nowISO();
      d.authorization.expiresAt = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString();
      d.authorization.status = 'authorized';
      addLog(
        d,
        '平台超管',
        '模板与授权',
        '刷新授权',
        '微信服务商授权',
        '授权状态校验通过，有效期已顺延'
      );
      persist();
      return { authorization: clone(d.authorization) };
    }
  }
];

function auditAction(ctx, action) {
  requireAdmin(ctx);
  const d = db();
  const audit = d.audits.find((a) => a.id === ctx.params.id);
  if (!audit || !inScope(ctx.user, audit.merchantId))
    throw httpError(404, '审核记录不存在');
  if (audit.status !== 'pending') throw httpError(400, '该审核记录已处理');
  const product = d.products.find((p) => p.id === audit.productId);
  if (!product) throw httpError(404, '商品不存在');
  if (action === 'reject') {
    const reason = String((ctx.body || {}).reason || '').trim();
    if (!reason) throw httpError(400, '请填写驳回原因');
    audit.rejectReason = reason;
    product.status = 'rejected';
    product.channelStatus = 'off';
  } else {
    product.status = 'approved';
    product.channelStatus = 'on';
  }
  audit.status = action === 'reject' ? 'rejected' : 'approved';
  audit.auditor = ctx.user.role === 'super' ? '平台超管' : '供应商运营';
  audit.auditedAt = nowISO();
  addLog(
    d,
    ctx.user.role === 'super' ? '平台超管' : '供应商运营',
    '商品审核',
    action === 'reject' ? '审核驳回' : '审核通过',
    product.name,
    action === 'reject' ? `驳回原因：${audit.rejectReason}` : '商品已通过审核并上架'
  );
  persist();
  return { ok: true };
}

function matchPattern(pattern, segments, params) {
  if (pattern.length !== segments.length) return false;
  for (let i = 0; i < pattern.length; i++) {
    const p = pattern[i];
    if (p.startsWith(':')) {
      params[p.slice(1)] = decodeURIComponent(segments[i]);
    } else if (p !== segments[i]) {
      return false;
    }
  }
  return true;
}

export async function mockRequest(path, { method = 'GET', body, headers = {} } = {}) {
  const [p, qs = ''] = String(path).split('?');
  const query = Object.fromEntries(new URLSearchParams(qs));
  const segments = p.split('/').filter(Boolean);
  const ctx = {
    method: String(method).toUpperCase(),
    path: p,
    segments,
    query,
    body: body || {},
    headers,
    params: {},
    user: parseToken(headers)
  };
  for (const route of ROUTES) {
    if (route.m !== ctx.method) continue;
    const params = {};
    if (!matchPattern(route.p, segments, params)) continue;
    ctx.params = params;
    const result = await route.h(ctx);
    return typeof result === 'string' ? result : clone(result);
  }
  throw httpError(404, `接口不存在（Mock）：${ctx.method} ${p}`);
}
