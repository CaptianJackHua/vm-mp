import { verifyToken } from './utils.js';

export function attachUser(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  req.user = verifyToken(token);
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ message: '登录已失效，请重新登录' });
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.kind !== 'admin') {
    return res.status(401).json({ message: '请先登录管理后台' });
  }
  next();
}

export function requireSuper(req, res, next) {
  if (!req.user || req.user.kind !== 'admin' || req.user.role !== 'super') {
    return res.status(403).json({ message: '仅平台超级管理员可执行该操作' });
  }
  next();
}

export function requireShopUser(req, res, next) {
  if (!req.user || req.user.kind !== 'shop') {
    return res.status(401).json({ message: '请先授权登录' });
  }
  next();
}
