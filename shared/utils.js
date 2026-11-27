// 前后端共享的工具函数（不依赖 Node 内置模块，可在浏览器中使用）
export const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const nowISO = () => new Date().toISOString();

export const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();

export const daysAgo = (d) => new Date(Date.now() - d * 24 * 3600 * 1000).toISOString();

export const dateKey = (offsetDays = 0) => {
  const d = new Date(Date.now() - offsetDays * 24 * 3600 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const money = (n) => Math.round(Number(n) * 100) / 100;

export const img = (prompt, size = 'square') =>
  `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    prompt
  )}&image_size=${size}`;
