import { Router } from 'express';
import { db, save } from '../db.js';
import { signToken, uid, nowISO } from '../utils.js';
import { attachUser, requireAuth } from '../auth.js';

const router = Router();

function adminProfile(user) {
  const d = db();
  const merchant = d.merchants.find((m) => m.id === user.merchantId) || null;
  const role = d.roles.find((r) => r.id === (user.role === 'super' ? 'role_super' : 'role_merchant'));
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

router.post('/login', (req, res) => {
  const d = db();
  const { username, password } = req.body || {};
  const user = d.users.find((u) => u.username === username && u.password === password);
  if (!user) return res.status(400).json({ message: '账号或密码错误' });
  const token = signToken({ kind: 'admin', uid: user.id, role: user.role, merchantId: user.merchantId });
  res.json({ token, profile: adminProfile(user) });
});

router.get('/me', attachUser, requireAuth, (req, res) => {
  const d = db();
  const user = d.users.find((u) => u.id === req.user.uid);
  if (!user) return res.status(401).json({ message: '账号不存在' });
  res.json({ profile: adminProfile(user) });
});

router.post('/shop/login', (req, res) => {
  const d = db();
  const { appId, nickname } = req.body || {};
  const merchant = d.merchants.find((m) => m.appId === appId);
  if (!merchant) return res.status(400).json({ message: '未识别到所属供应商，请检查 AppID' });
  const openId = `wx_openid_${merchant.id}_demo`;
  let user = d.shopUsers.find((u) => u.openId === openId);
  if (!user) {
    user = {
      id: uid('su'),
      openId,
      nickname: nickname || `微信用户${Math.floor(Math.random() * 9000 + 1000)}`,
      avatar: '',
      phone: '',
      merchantId: merchant.id,
      createdAt: nowISO()
    };
    d.shopUsers.push(user);
    save();
  }
  const token = signToken({ kind: 'shop', uid: user.id, merchantId: merchant.id });
  res.json({ token, user, merchant });
});

router.put('/shop/phone', attachUser, requireAuth, (req, res) => {
  const d = db();
  const user = d.shopUsers.find((u) => u.id === req.user.uid);
  if (!user) return res.status(401).json({ message: '用户不存在' });
  const phone = String(req.body?.phone || '').trim();
  if (!/^1[3-9]\d{9}$/.test(phone)) return res.status(400).json({ message: '请输入正确的手机号' });
  user.phone = phone;
  save();
  res.json({ user });
});

router.get('/shop/me', attachUser, requireAuth, (req, res) => {
  const d = db();
  const user = d.shopUsers.find((u) => u.id === req.user.uid);
  if (!user) return res.status(401).json({ message: '用户不存在' });
  res.json({ user });
});

export default router;
