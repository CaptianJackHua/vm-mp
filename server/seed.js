import { uid, nowISO, hoursAgo, daysAgo, dateKey, img } from '../shared/utils.js';

const banners = {
  m1: [
    {
      id: 'b_m1_1',
      image: img(
        'fresh organic vegetables and fruits on a wooden table, bright natural light, premium grocery e-commerce banner, Chinese style, clean composition',
        'landscape_16_9'
      ),
      title: '中兵优选 · 产地直供',
      subtitle: '当季好物 次日达',
      link: 'category:c1'
    },
    {
      id: 'b_m1_2',
      image: img(
        'premium northeast rice in burlap sack with rice grains, warm sunlight, food photography banner, high-end grocery, minimal',
        'landscape_16_9'
      ),
      title: '五常新米上市',
      subtitle: '满 100 减 10',
      link: 'product:p3'
    },
    {
      id: 'b_m1_3',
      image: img(
        'cold pressed rapeseed oil bottle with fresh rapeseed flowers, clean studio lighting, grocery product banner',
        'landscape_16_9'
      ),
      title: '压榨菜籽油特惠',
      subtitle: '家庭厨房必备',
      link: 'product:p4'
    }
  ],
  m2: [
    {
      id: 'b_m2_1',
      image: img(
        'fresh peaches and mangoes in a gift box, colorful summer fruit, bright studio light, fruit shop banner, appetizing',
        'landscape_16_9'
      ),
      title: '鲜果时光 · 当季鲜果',
      subtitle: '冷链直发 坏果包赔',
      link: 'category:c1'
    },
    {
      id: 'b_m2_2',
      image: img(
        'daily nuts gift box with assorted nuts in bowls, warm wooden background, premium snack banner',
        'landscape_16_9'
      ),
      title: '每日坚果礼盒',
      subtitle: '办公室零食首选',
      link: 'product:p10'
    }
  ],
  m3: [
    {
      id: 'b_m3_1',
      image: img(
        'modern tech accessories flat lay, gan charger, usb c cable, power bank on dark blue background, sleek e-commerce banner',
        'landscape_16_9'
      ),
      title: '恒达数码 · 配件焕新',
      subtitle: '原厂品质 一年质保',
      link: 'category:c4'
    },
    {
      id: 'b_m3_2',
      image: img(
        '65w gallium nitride charger close up on minimal desk, blue neon accent, tech product banner',
        'landscape_16_9'
      ),
      title: '65W 氮化镓快充',
      subtitle: '一个充电器搞定全部',
      link: 'product:p12'
    }
  ]
};

const categories = [
  { id: 'c1', name: '生鲜果蔬', icon: '🥬', sort: 1 },
  { id: 'c2', name: '粮油调味', icon: '🌾', sort: 2 },
  { id: 'c3', name: '休闲零食', icon: '🥜', sort: 3 },
  { id: 'c4', name: '数码配件', icon: '🔌', sort: 4 },
  { id: 'c5', name: '办公用品', icon: '🖊️', sort: 5 },
  { id: 'c6', name: '家居日用', icon: '🏠', sort: 6 }
];

function product(p) {
  return {
    specs: [{ label: '标准装', delta: 0 }],
    images: [],
    sales: 0,
    originPrice: 0,
    channelStatus: 'on',
    status: 'approved',
    version: 1,
    mirrorVersion: '',
    mirrorRefId: null,
    description: '',
    createdAt: daysAgo(20),
    ...p
  };
}

const products = [
  product({
    id: 'p1',    name: '有机高山娃娃菜 500g',
    subtitle: '高山基地直采 · 脆嫩清甜',
    categoryId: 'c1',
    merchantId: 'm1',
    source: 'zhongbing',
    price: 6.8,
    originPrice: 9.9,
    stock: 120,
    sales: 2380,
    unit: '份',
    images: [
      img('fresh organic baby napa cabbage on wooden board, bright natural light, food photography, clean background'),
      img('basket of fresh baby cabbage in farm field, morning sunlight, organic vegetable photography')
    ],
    specs: [
      { label: '500g/份', delta: 0 },
      { label: '1000g/份', delta: 5.2 }
    ],
    description: '来自海拔 1200 米高山基地，昼夜温差大，叶片脆嫩清甜。当日采摘、当日发运，全程冷链。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(30)
  }),
  product({
    id: 'p2',
    name: '云南高山蓝莓 125g*4 盒',
    subtitle: '果径 18mm+ · 花青素满满',
    categoryId: 'c1',
    merchantId: 'm1',
    source: 'zhongbing',
    price: 49.9,
    originPrice: 69.9,
    stock: 0,
    sales: 860,
    unit: '箱',
    images: [
      img('fresh blueberries in wooden bowl, water droplets, dark blue berries macro photography, bright studio light'),
      img('blueberry farm with ripe berries in morning light, shallow depth of field')
    ],
    description: '云南高原产区，果径 18mm 以上，颗颗手选。整箱冷链配送，建议 3 日内食用。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(28)
  }),
  product({
    id: 'p3',
    name: '五常大米 5kg',
    subtitle: '稻花香 2 号 · 当季新米',
    categoryId: 'c2',
    merchantId: 'm1',
    source: 'zhongbing',
    price: 69.9,
    originPrice: 89.0,
    stock: 300,
    sales: 1580,
    unit: '袋',
    images: [
      img('premium rice grains close up in burlap sack, warm light, food product photography, high quality'),
      img('bowl of steamed white rice on wooden table, steam, appetizing food photography')
    ],
    specs: [
      { label: '5kg/袋', delta: 0 },
      { label: '10kg/袋', delta: 62 }
    ],
    description: '五常核心产区稻花香 2 号，当季新米，米香浓郁，粒粒饱满。真空锁鲜包装。',
    mirrorVersion: 'ZB-2026.10.18',
    createdAt: daysAgo(26)
  }),
  product({
    id: 'p4',
    name: '有机压榨菜籽油 5L',
    subtitle: '物理压榨 · 非转基因',
    categoryId: 'c2',
    merchantId: 'm1',
    source: 'local',
    price: 89.0,
    originPrice: 109.0,
    stock: 88,
    sales: 420,
    unit: '桶',
    images: [
      img('golden rapeseed oil in glass bottle with rapeseed flowers, clean studio lighting, premium food product'),
      img('rapeseed field under blue sky, yellow flowers, countryside landscape photography')
    ],
    description: '选用非转基因油菜籽，物理压榨工艺，保留天然营养与香味。适合中式烹饪。',
    version: 3,
    createdAt: daysAgo(18)
  }),
  product({
    id: 'p5',
    name: '赣南脐橙 5 斤装',
    subtitle: '现摘现发 · 甜度 15°',
    categoryId: 'c1',
    merchantId: 'm1',
    source: 'local',
    price: 29.9,
    originPrice: 39.9,
    stock: 200,
    sales: 0,
    unit: '箱',
    status: 'pending',
    version: 1,
    mirrorRefId: 'p17',
    images: [
      img('fresh navel oranges in wooden crate, green leaves, bright orange color, fruit photography'),
      img('navel orange orchard in Jiangxi China, ripe oranges on trees, sunny day')
    ],
    specs: [
      { label: '5 斤装', delta: 0 },
      { label: '10 斤装', delta: 25 }
    ],
    description: '江西赣南核心产区脐橙，现摘现发，皮薄多汁，甜度可达 15 度。',
    createdAt: daysAgo(2)
  }),
  product({
    id: 'p6',
    name: '临安山核桃仁 250g',
    subtitle: '手剥椒盐味 · 每日坚果',
    categoryId: 'c3',
    merchantId: 'm1',
    source: 'local',
    price: 59.9,
    originPrice: 79.9,
    stock: 40,
    sales: 0,
    unit: '罐',
    status: 'rejected',
    version: 1,
    mirrorRefId: 'p19',
    images: [
      img('roasted pecan kernels in glass jar, close up, warm light, snack product photography'),
      img('pecan nuts on rustic wooden board with shells, natural light')
    ],
    description: '临安原产山核桃，手工剥仁，椒盐味，独立罐装锁鲜。',
    createdAt: daysAgo(5)
  }),
  product({
    id: 'p7',
    name: '阳山水蜜桃 4 个装',
    subtitle: '软糯多汁 · 顺丰冷链',
    categoryId: 'c1',
    merchantId: 'm2',
    source: 'zhongbing',
    price: 39.9,
    originPrice: 49.9,
    stock: 60,
    sales: 1290,
    unit: '盒',
    images: [
      img('ripe honey peaches in gift box, pink and white, soft light, fruit product photography, premium'),
      img('honey peach orchard, peaches on branches, summer sunlight')
    ],
    description: '无锡阳山产区水蜜桃，果肉软糯，汁水充盈。顺丰冷链直发，坏果包赔。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(24)
  }),
  product({
    id: 'p8',
    name: '海南贵妃芒 5 斤',
    subtitle: '树上熟 · 香甜细腻',
    categoryId: 'c1',
    merchantId: 'm2',
    source: 'local',
    price: 45.9,
    originPrice: 59.9,
    stock: 150,
    sales: 980,
    unit: '箱',
    status: 'approved',
    version: 2,
    images: [
      img('ripe mangoes in woven basket, tropical fruits, bright sunlight, product photography'),
      img('mango tree with ripe fruits in Hainan, blue sky, tropical farm')
    ],
    description: '海南三亚树上熟贵妃芒，果香浓郁，纤维少。自然成熟采摘，冷链发货。',
    createdAt: daysAgo(16)
  }),
  product({
    id: 'p9',
    name: '新奇士柠檬 6 个',
    subtitle: '皮薄汁多 · 冷饮搭档',
    categoryId: 'c1',
    merchantId: 'm2',
    source: 'zhongbing',
    price: 19.9,
    originPrice: 25.9,
    stock: 0,
    sales: 760,
    unit: '袋',
    images: [
      img('fresh lemons in mesh bag, yellow citrus, water drops, bright studio photography'),
      img('lemon slices with mint in water glass, refreshing summer drink')
    ],
    description: '进口新奇士柠檬，果形饱满，皮薄多汁，冷饮、烘焙皆宜。',
    mirrorVersion: 'ZB-2026.09.20',
    createdAt: daysAgo(22)
  }),
  product({
    id: 'p10',
    name: '每日坚果礼盒 750g',
    subtitle: '30 小包 · 六种坚果',
    categoryId: 'c3',
    merchantId: 'm2',
    source: 'zhongbing',
    price: 79.9,
    originPrice: 99.0,
    stock: 90,
    sales: 2140,
    unit: '盒',
    images: [
      img('assorted nuts and dried fruits in gift box, almonds cashews cranberries, premium snack photography'),
      img('daily nut packs arranged on table, mixed nuts, healthy snack')
    ],
    description: '每日坚果礼盒，含巴旦木、腰果、核桃仁、蔓越莓等六种坚果果干，独立小包装。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(20)
  }),
  product({
    id: 'p11',
    name: '手工红薯粉条 500g',
    subtitle: '农家手工 · 久煮不烂',
    categoryId: 'c2',
    merchantId: 'm2',
    source: 'local',
    price: 15.8,
    originPrice: 19.9,
    stock: 25,
    sales: 0,
    unit: '袋',
    status: 'pending',
    version: 1,
    images: [
      img('dried sweet potato vermicelli bundles on bamboo mat, rustic farm style, natural light'),
      img('sweet potato starch noodles in bowl with vegetables, Chinese home cooking')
    ],
    description: '农家手工制作红薯粉条，无添加，晶莹剔透，久煮不烂，炖菜火锅皆宜。',
    createdAt: daysAgo(1)
  }),
  product({
    id: 'p12',
    name: '65W 氮化镓快充充电器',
    subtitle: '双口输出 · 折叠插脚',
    categoryId: 'c4',
    merchantId: 'm3',
    source: 'zhongbing',
    price: 129.0,
    originPrice: 169.0,
    stock: 500,
    sales: 3260,
    unit: '个',
    images: [
      img('65w gan fast charger on minimal gray background, usb c ports, tech product photography, studio light'),
      img('gan charger with laptop and phone on desk, modern workspace, blue accent light')
    ],
    specs: [
      { label: '白色', delta: 0 },
      { label: '黑色', delta: 0 }
    ],
    description: '65W 大功率氮化镓充电器，双口智能分配，支持 PD/QC 快充协议，折叠插脚便携。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(32)
  }),
  product({
    id: 'p13',
    name: '磁吸无线充电宝 10000mAh',
    subtitle: '磁吸吸附 · 20W 快充',
    categoryId: 'c4',
    merchantId: 'm3',
    source: 'local',
    price: 199.0,
    originPrice: 249.0,
    stock: 8,
    sales: 640,
    unit: '个',
    images: [
      img('magnetic wireless power bank attached to smartphone, sleek design, dark background, tech product'),
      img('power bank on desk with cable, minimal tech accessories flat lay')
    ],
    description: '10000mAh 磁吸无线充电宝，支持 20W 有线快充，轻薄便携，出行必备。',
    version: 2,
    createdAt: daysAgo(12)
  }),
  product({
    id: 'p14',
    name: 'Type-C 编织数据线 1.5m',
    subtitle: '尼龙编织 · 100W 快充',
    categoryId: 'c4',
    merchantId: 'm3',
    source: 'zhongbing',
    price: 29.9,
    originPrice: 39.9,
    stock: 999,
    sales: 5620,
    unit: '根',
    images: [
      img('braided usb c cable coiled on dark surface, 100w fast charging, tech accessories photography'),
      img('usb c cable connected to phone on wooden desk, close up, warm light')
    ],
    description: '尼龙编织 Type-C 数据线，支持 100W PD 快充与 480Mbps 传输，耐弯折。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(35)
  }),
  product({
    id: 'p15',
    name: '人体工学无线鼠标',
    subtitle: '静音按键 · 三模连接',
    categoryId: 'c5',
    merchantId: 'm3',
    source: 'local',
    price: 89.0,
    originPrice: 119.0,
    stock: 120,
    sales: 0,
    unit: '个',
    status: 'pending',
    version: 1,
    mirrorRefId: 'p18',
    images: [
      img('ergonomic wireless mouse on white desk, minimal workspace, soft shadow, product photography'),
      img('hand using ergonomic mouse at office desk, comfortable grip, modern office')
    ],
    description: '人体工学造型，静音微动，支持蓝牙/2.4G/有线三模连接，长续航。',
    createdAt: hoursAgo(52)
  }),
  product({
    id: 'p16',
    name: '桌面多层收纳盒',
    subtitle: '可叠加 · 大容量',
    categoryId: 'c6',
    merchantId: 'm3',
    source: 'zhongbing',
    price: 45.0,
    originPrice: 59.0,
    stock: 0,
    sales: 380,
    unit: '个',
    images: [
      img('white desktop storage organizer with drawers, minimal stationery on desk, clean product photo'),
      img('tidy study desk with storage boxes and stationery, cozy workspace')
    ],
    description: '桌面多层收纳盒，可自由叠加，分区收纳文具、化妆品与杂物。',
    mirrorVersion: 'ZB-2026.08.12',
    createdAt: daysAgo(40)
  }),
  product({
    id: 'p17',
    name: '赣南脐橙 5 斤装（中兵镜像）',
    subtitle: '中兵商城同款 · 产地直供',
    categoryId: 'c1',
    merchantId: 'm1',
    source: 'zhongbing',
    price: 32.9,
    originPrice: 42.9,
    stock: 500,
    sales: 1860,
    unit: '箱',
    images: [
      img('fresh navel oranges in crate with leaves, bright orange, fruit e-commerce photo')
    ],
    description: '中兵商城同款赣南脐橙，产区直发，标准分级。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(30)
  }),
  product({
    id: 'p18',
    name: '人体工学无线鼠标（中兵镜像）',
    subtitle: '中兵商城同款 · 静音三模',
    categoryId: 'c5',
    merchantId: 'm3',
    source: 'zhongbing',
    price: 99.0,
    originPrice: 129.0,
    stock: 300,
    sales: 720,
    unit: '个',
    images: [
      img('wireless ergonomic mouse, premium product shot, dark gray, studio lighting')
    ],
    description: '中兵商城同款人体工学无线鼠标，静音微动，三模连接。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(30)
  }),
  product({
    id: 'p19',
    name: '临安山核桃仁 250g（中兵镜像）',
    subtitle: '中兵商城同款 · 手剥椒盐',
    categoryId: 'c3',
    merchantId: 'm1',
    source: 'zhongbing',
    price: 65.0,
    originPrice: 85.0,
    stock: 120,
    sales: 540,
    unit: '罐',
    images: [
      img('pecan kernels in transparent jar, premium nuts, studio product photography')
    ],
    description: '中兵商城同款临安山核桃仁，独立罐装。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(30)
  })
];

products.forEach((p) => {
  if (p.status !== 'approved') p.channelStatus = 'off';
});

const homeConfig = {
  m1: {
    themeColor: '#1677ff',
    slogan: '产地直供 · 品质生活',
    notice: '11.11 会员日：满 100 减 10，生鲜全场次日达，18:00 前下单当日发货',
    banners: banners.m1,
    quickNav: [
      { id: 'q1', icon: '🥬', text: '生鲜果蔬', categoryId: 'c1' },
      { id: 'q2', icon: '🌾', text: '粮油调味', categoryId: 'c2' },
      { id: 'q3', icon: '🥜', text: '休闲零食', categoryId: 'c3' },
      { id: 'q4', icon: '🔥', text: '热销榜单', categoryId: '' }
    ],
    sections: [
      {
        id: 's_m1_1',
        title: '产地直供',
        desc: '深入源头基地，从田间到餐桌只需 24 小时',
        image: img(
          'farmer harvesting fresh vegetables in field, sunrise, warm and trustworthy atmosphere, photography',
          'landscape_4_3'
        ),
        link: 'category:c1'
      },
      {
        id: 's_m1_2',
        title: '五常新米季',
        desc: '核心产区稻花香，当季新米真空锁鲜',
        image: img(
          'rice field golden harvest, northeast China, blue sky, agricultural landscape photography',
          'landscape_4_3'
        ),
        link: 'product:p3'
      }
    ],
    intro: {
      title: '中兵优选供应链',
      desc: '专注生鲜与粮油供应链服务，服务 2000+ 企事业单位食堂，自建冷链仓配体系，全程可追溯。',
      tags: ['产地直供', '全程冷链', '品质保障', '次日达'],
      image: img('modern cold chain warehouse with fresh produce boxes, professional logistics, bright lighting')
    }
  },
  m2: {
    themeColor: '#52c41a',
    slogan: '当季鲜果 · 冷链直达',
    notice: '鲜果时光会员专享：满 99 减 5，坏果包赔，48 小时内极速退款',
    banners: banners.m2,
    quickNav: [
      { id: 'q1', icon: '🍑', text: '当季鲜果', categoryId: 'c1' },
      { id: 'q2', icon: '🥜', text: '坚果零食', categoryId: 'c3' },
      { id: 'q3', icon: '🌾', text: '粮油干货', categoryId: 'c2' },
      { id: 'q4', icon: '🔥', text: '热销榜单', categoryId: '' }
    ],
    sections: [
      {
        id: 's_m2_1',
        title: '当季鲜果',
        desc: '每日凌晨采摘，冷链直发，锁住新鲜',
        image: img(
          'fresh peaches and mangoes on ice in market, vibrant colors, fresh fruit photography',
          'landscape_4_3'
        ),
        link: 'category:c1'
      }
    ],
    intro: {
      title: '鲜果时光果蔬专营店',
      desc: '深耕水果供应链 8 年，与全国 30+ 产区基地直连，全程冷链，坏果包赔。',
      tags: ['基地直连', '冷链直发', '坏果包赔'],
      image: img('fruit shop interior with colorful fresh fruits, bright and clean, retail photography')
    }
  },
  m3: {
    themeColor: '#722ed1',
    slogan: '数码配件 · 品质之选',
    notice: '恒达数码：全场满 200 减 20，原厂品质一年质保，7 天无理由退换',
    banners: banners.m3,
    quickNav: [
      { id: 'q1', icon: '🔌', text: '充电配件', categoryId: 'c4' },
      { id: 'q2', icon: '🖊️', text: '办公用品', categoryId: 'c5' },
      { id: 'q3', icon: '🏠', text: '家居日用', categoryId: 'c6' },
      { id: 'q4', icon: '🔥', text: '热销榜单', categoryId: '' }
    ],
    sections: [
      {
        id: 's_m3_1',
        title: '快充实验室',
        desc: '氮化镓技术，小体积大功率，出行更轻便',
        image: img(
          'gan chargers and cables arranged on dark desk, blue neon lighting, tech product photography',
          'landscape_4_3'
        ),
        link: 'category:c4'
      }
    ],
    intro: {
      title: '恒达数码配件',
      desc: '专注 3C 数码配件研发与销售，自有工厂直供，全系产品通过 3C 认证，一年质保。',
      tags: ['工厂直供', '3C 认证', '一年质保'],
      image: img('modern electronics accessories store shelves, clean display, retail photography')
    }
  }
};

const merchants = [
  {
    id: 'm1',
    name: '中兵优选供应链',
    shortName: '中兵优选',
    appId: 'wx0001supplier',
    subject: '中兵优选供应链管理有限公司',
    contact: '张伟',
    phone: '13800001111',
    status: 'active',
    settlement: { bank: '中国工商银行北京分行', account: '6222 **** **** 8888', cycle: 'T+1', rate: 0.6 },
    theme: { primary: '#1677ff' },
    freight: { base: 8, freeOver: 99 },
    createdAt: daysAgo(320)
  },
  {
    id: 'm2',
    name: '鲜果时光果蔬专营店',
    shortName: '鲜果时光',
    appId: 'wx0002fruit',
    subject: '北京鲜果时光商贸有限公司',
    contact: '李娜',
    phone: '13800002222',
    status: 'active',
    settlement: { bank: '中国建设银行北京分行', account: '6217 **** **** 6666', cycle: 'T+3', rate: 0.6 },
    theme: { primary: '#52c41a' },
    freight: { base: 6, freeOver: 59 },
    createdAt: daysAgo(240)
  },
  {
    id: 'm3',
    name: '恒达数码配件旗舰店',
    shortName: '恒达数码',
    appId: 'wx0003digital',
    subject: '深圳市恒达数码科技有限公司',
    contact: '王强',
    phone: '13800003333',
    status: 'active',
    settlement: { bank: '招商银行深圳分行', account: '6225 **** **** 3333', cycle: 'T+7', rate: 0.38 },
    theme: { primary: '#722ed1' },
    freight: { base: 10, freeOver: 129 },
    createdAt: daysAgo(180)
  }
];

const users = [
  {
    id: 'admin',
    username: 'admin',
    password: 'admin123',
    name: '平台超管',
    role: 'super',
    merchantId: null,
    avatar: ''
  },
  {
    id: 'u_m1',
    username: 'supplier01',
    password: '123456',
    name: '张伟（供应商运营）',
    role: 'merchant',
    merchantId: 'm1',
    avatar: ''
  }
];

const shopUsers = [
  {
    id: 'su_m1',
    openId: 'wx_openid_m1_demo',
    nickname: '张伟',
    avatar: img('portrait avatar of a friendly Chinese man, simple flat style, blue background', 'square'),
    phone: '13800001111',
    merchantId: 'm1',
    createdAt: daysAgo(120)
  },
  {
    id: 'su_m2',
    openId: 'wx_openid_m2_demo',
    nickname: '李娜',
    avatar: img('portrait avatar of a friendly Chinese woman, simple flat style, green background', 'square'),
    phone: '13800002222',
    merchantId: 'm2',
    createdAt: daysAgo(90)
  },
  {
    id: 'su_m3',
    openId: 'wx_openid_m3_demo',
    nickname: '王强',
    avatar: img('portrait avatar of a Chinese man with glasses, simple flat style, purple background', 'square'),
    phone: '13800003333',
    merchantId: 'm3',
    createdAt: daysAgo(60)
  }
];

const addresses = [
  { id: 'addr1', userId: 'su_m1', name: '张伟', phone: '13800001111', region: '北京市 海淀区', detail: '中关村大街 27 号 中关村大厦 12 层', isDefault: true },
  { id: 'addr2', userId: 'su_m1', name: '张伟', phone: '13800001111', region: '北京市 朝阳区', detail: '建国路 88 号 SOHO 现代城 B 座 1802', isDefault: false },
  { id: 'addr3', userId: 'su_m2', name: '李娜', phone: '13800002222', region: '北京市 西城区', detail: '金融街 9 号 金融街购物中心 6 层', isDefault: true },
  { id: 'addr4', userId: 'su_m3', name: '王强', phone: '13800003333', region: '深圳市 南山区', detail: '科技园中区 科苑路 15 号 科兴科学园 A 栋', isDefault: true }
];

const findProduct = (id) => products.find((p) => p.id === id);

function orderItem(pid, specLabel, qty) {
  const p = findProduct(pid);
  const spec = (p.specs || []).find((s) => s.label === specLabel) || p.specs[0];
  const price = Math.round((p.price + (spec?.delta || 0)) * 100) / 100;
  return {
    productId: p.id,
    name: p.name,
    image: p.images[0],
    spec: spec ? spec.label : '标准装',
    price,
    qty
  };
}

function makeOrder(o) {
  const items = o.items;
  const goodsAmount = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
  const merchant = merchants.find((m) => m.id === o.merchantId);
  const freight = o.freight ?? (goodsAmount >= merchant.freight.freeOver ? 0 : merchant.freight.base);
  const discount = o.discount ?? 0;
  const payAmount = Math.round((goodsAmount + freight - discount) * 100) / 100;
  return {
    discount: 0,
    goodsAmount,
    freight,
    payAmount,
    remark: '',
    logistics: null,
    paidAt: null,
    shippedAt: null,
    finishedAt: null,
    refundId: null,
    ...o,
    items,
    goodsAmount,
    freight,
    discount,
    payAmount
  };
}

const orderNos = {
  o1: 'ZB202611270001',
  o2: 'ZB202611270002',
  o3: 'ZB202611250003',
  o4: 'ZB202611170004',
  o5: 'ZB202611270005',
  o6: 'ZB202611070006',
  o7: 'ZB202611260007',
  o8: 'ZB202611160008',
  o9: 'ZB202611240009'
};

const orders = [
  makeOrder({
    id: 'o1',
    orderNo: orderNos.o1,
    merchantId: 'm1',
    userId: 'su_m1',
    items: [orderItem('p1', '500g/份', 2), orderItem('p3', '5kg/袋', 1)],
    payChannel: 'zhongbing',
    status: 'pending_pay',
    address: { name: '张伟', phone: '13800001111', region: '北京市 海淀区', detail: '中关村大街 27 号 中关村大厦 12 层' },
    createdAt: hoursAgo(1.5),
    remark: '请放在前台'
  }),
  makeOrder({
    id: 'o2',
    orderNo: orderNos.o2,
    merchantId: 'm1',
    userId: 'su_m1',
    items: [orderItem('p4', '标准装', 1), orderItem('p1', '1000g/份', 2)],
    payChannel: 'zhongbing',
    status: 'pending_ship',
    address: { name: '张伟', phone: '13800001111', region: '北京市 海淀区', detail: '中关村大街 27 号 中关村大厦 12 层' },
    createdAt: hoursAgo(6),
    paidAt: hoursAgo(5.8),
    discount: 10
  }),
  makeOrder({
    id: 'o3',
    orderNo: orderNos.o3,
    merchantId: 'm1',
    userId: 'su_m1',
    items: [orderItem('p3', '5kg/袋', 2)],
    payChannel: 'wxpay',
    status: 'pending_receive',
    address: { name: '张伟', phone: '13800001111', region: '北京市 朝阳区', detail: '建国路 88 号 SOHO 现代城 B 座 1802' },
    createdAt: daysAgo(2),
    paidAt: daysAgo(2),
    shippedAt: daysAgo(1.2),
    discount: 10,
    logistics: {
      company: '顺丰速运',
      no: 'SF1234567890123',
      tracks: [
        { time: daysAgo(1.2), desc: '【北京】快件已从北京转运中心发出' },
        { time: daysAgo(0.9), desc: '【北京】快件到达海淀区营业点' },
        { time: daysAgo(0.5), desc: '【北京】快件正在派送中，快递员：李师傅 138****1234' }
      ]
    }
  }),
  makeOrder({
    id: 'o4',
    orderNo: orderNos.o4,
    merchantId: 'm1',
    userId: 'su_m1',
    items: [orderItem('p1', '500g/份', 5), orderItem('p3', '5kg/袋', 1)],
    payChannel: 'wxpay',
    status: 'completed',
    address: { name: '张伟', phone: '13800001111', region: '北京市 海淀区', detail: '中关村大街 27 号 中关村大厦 12 层' },
    createdAt: daysAgo(10),
    paidAt: daysAgo(10),
    shippedAt: daysAgo(9),
    finishedAt: daysAgo(8),
    discount: 10,
    refundId: 'r1',
    logistics: {
      company: '京东物流',
      no: 'JD000123456789',
      tracks: [
        { time: daysAgo(9), desc: '【北京】商品已出库' },
        { time: daysAgo(8.5), desc: '【北京】快件已签收，感谢使用京东物流' }
      ]
    }
  }),
  makeOrder({
    id: 'o5',
    orderNo: orderNos.o5,
    merchantId: 'm2',
    userId: 'su_m2',
    items: [orderItem('p7', '标准装', 1), orderItem('p10', '标准装', 1)],
    payChannel: 'zhongbing',
    status: 'refunding',
    address: { name: '李娜', phone: '13800002222', region: '北京市 西城区', detail: '金融街 9 号 金融街购物中心 6 层' },
    createdAt: hoursAgo(10),
    paidAt: hoursAgo(9.8),
    discount: 5,
    refundId: 'r2'
  }),
  makeOrder({
    id: 'o6',
    orderNo: orderNos.o6,
    merchantId: 'm2',
    userId: 'su_m2',
    items: [orderItem('p8', '标准装', 2)],
    payChannel: 'wxpay',
    status: 'completed',
    address: { name: '李娜', phone: '13800002222', region: '北京市 西城区', detail: '金融街 9 号 金融街购物中心 6 层' },
    createdAt: daysAgo(20),
    paidAt: daysAgo(20),
    shippedAt: daysAgo(19),
    finishedAt: daysAgo(18),
    discount: 5,
    refundId: 'r3',
    logistics: {
      company: '顺丰速运',
      no: 'SF9876543210987',
      tracks: [
        { time: daysAgo(19), desc: '【北京】快件已发出' },
        { time: daysAgo(18), desc: '【北京】快件已签收' }
      ]
    }
  }),
  makeOrder({
    id: 'o7',
    orderNo: orderNos.o7,
    merchantId: 'm3',
    userId: 'su_m3',
    items: [orderItem('p12', '白色', 1), orderItem('p14', '标准装', 2)],
    payChannel: 'zhongbing',
    status: 'pending_receive',
    address: { name: '王强', phone: '13800003333', region: '深圳市 南山区', detail: '科技园中区 科苑路 15 号 科兴科学园 A 栋' },
    createdAt: daysAgo(1.5),
    paidAt: daysAgo(1.4),
    shippedAt: daysAgo(0.8),
    logistics: {
      company: '中通快递',
      no: 'ZT7788990011223',
      tracks: [
        { time: daysAgo(0.8), desc: '【深圳】快件已揽收' },
        { time: daysAgo(0.3), desc: '【深圳】快件到达南山区网点，正在派送' }
      ]
    }
  }),
  makeOrder({
    id: 'o8',
    orderNo: orderNos.o8,
    merchantId: 'm3',
    userId: 'su_m3',
    items: [orderItem('p13', '标准装', 1)],
    payChannel: 'wxpay',
    status: 'completed',
    address: { name: '王强', phone: '13800003333', region: '深圳市 南山区', detail: '科技园中区 科苑路 15 号 科兴科学园 A 栋' },
    createdAt: daysAgo(15),
    paidAt: daysAgo(15),
    shippedAt: daysAgo(14),
    finishedAt: daysAgo(13)
  }),
  makeOrder({
    id: 'o9',
    orderNo: orderNos.o9,
    merchantId: 'm1',
    userId: 'su_m1',
    items: [orderItem('p2', '标准装', 1)],
    payChannel: 'wxpay',
    status: 'cancelled',
    address: { name: '张伟', phone: '13800001111', region: '北京市 海淀区', detail: '中关村大街 27 号 中关村大厦 12 层' },
    createdAt: daysAgo(3)
  })
];

const refunds = [
  {
    id: 'r1',
    orderId: 'o4',
    orderNo: orderNos.o4,
    merchantId: 'm1',
    userId: 'su_m1',
    amount: 10,
    reason: '少件/漏发 · 娃娃菜少发 1 份',
    type: '仅退款',
    status: 'done',
    createdAt: daysAgo(8.5),
    handledAt: daysAgo(8.2),
    remark: '已核实少发，补偿 10 元',
    timeline: [
      { time: daysAgo(8.5), text: '买家发起退款申请' },
      { time: daysAgo(8.4), text: '商家审核通过' },
      { time: daysAgo(8.2), text: '退款成功，原路退回' }
    ]
  },
  {
    id: 'r2',
    orderId: 'o5',
    orderNo: orderNos.o5,
    merchantId: 'm2',
    userId: 'su_m2',
    amount: 39.9,
    reason: '商品破损 · 水蜜桃到货压坏 2 个',
    type: '仅退款',
    status: 'pending',
    createdAt: hoursAgo(2),
    handledAt: null,
    remark: '',
    timeline: [{ time: hoursAgo(2), text: '买家发起退款申请，等待商家处理' }]
  },
  {
    id: 'r3',
    orderId: 'o6',
    orderNo: orderNos.o6,
    merchantId: 'm2',
    userId: 'su_m2',
    amount: 30,
    reason: '口感不佳',
    type: '仅退款',
    status: 'rejected',
    createdAt: daysAgo(17),
    handledAt: daysAgo(16.5),
    remark: '生鲜商品已签收 3 天，超出理赔时效',
    timeline: [
      { time: daysAgo(17), text: '买家发起退款申请' },
      { time: daysAgo(16.5), text: '商家驳回：超出理赔时效' }
    ]
  }
];

const audits = [
  {
    id: 'a1',
    productId: 'p5',
    merchantId: 'm1',
    submittedAt: hoursAgo(30),
    status: 'pending',
    rejectReason: '',
    auditor: '',
    auditedAt: null
  },
  {
    id: 'a2',
    productId: 'p11',
    merchantId: 'm2',
    submittedAt: hoursAgo(6),
    status: 'pending',
    rejectReason: '',
    auditor: '',
    auditedAt: null
  },
  {
    id: 'a3',
    productId: 'p15',
    merchantId: 'm3',
    submittedAt: hoursAgo(52),
    status: 'pending',
    rejectReason: '',
    auditor: '',
    auditedAt: null
  },
  {
    id: 'a4',
    productId: 'p6',
    merchantId: 'm1',
    submittedAt: daysAgo(3),
    status: 'rejected',
    rejectReason: '商品主图不清晰，且缺少质检报告，请补充后重新提交',
    auditor: '平台超管',
    auditedAt: daysAgo(2)
  },
  {
    id: 'a5',
    productId: 'p4',
    merchantId: 'm1',
    submittedAt: daysAgo(6),
    status: 'approved',
    rejectReason: '',
    auditor: '平台超管',
    auditedAt: daysAgo(6)
  },
  {
    id: 'a6',
    productId: 'p8',
    merchantId: 'm2',
    submittedAt: daysAgo(9),
    status: 'approved',
    rejectReason: '',
    auditor: '平台超管',
    auditedAt: daysAgo(9)
  },
  {
    id: 'a7',
    productId: 'p13',
    merchantId: 'm3',
    submittedAt: daysAgo(4),
    status: 'approved',
    rejectReason: '',
    auditor: '平台超管',
    auditedAt: daysAgo(4)
  }
];

const reconciliation = [];
let recSeq = 0;
for (let day = 0; day < 7; day++) {
  merchants.forEach((m, mi) => {
    ['zhongbing', 'wxpay'].forEach((channel, ci) => {
      recSeq += 1;
      const base = 3200 + mi * 1800 + day * 260 + ci * 900;
      const orderCount = 18 + mi * 7 + day + ci * 3;
      const orderAmount = Math.round((base + day * 73.2 + ci * 128.4) * 100) / 100;
      const hasDiff = (day === 1 && mi === 1 && ci === 0) || (day === 3 && mi === 2 && ci === 1) || (day === 0 && mi === 0 && ci === 1);
      const diff = hasDiff ? (day === 0 ? 12.8 : day === 1 ? -36.5 : 88.2) : 0;
      const payAmount = Math.round((orderAmount + diff) * 100) / 100;
      reconciliation.push({
        id: `rec_${recSeq}`,
        date: dateKey(day),
        merchantId: m.id,
        channel,
        orderCount,
        orderAmount,
        payAmount,
        diff,
        status: hasDiff ? 'diff' : 'matched',
        ticket: hasDiff
          ? {
              id: `tk_${recSeq}`,
              assignee: day === 0 ? '陈敏' : day === 1 ? '刘洋' : '',
              status: day === 0 ? 'processing' : 'open',
              note: day === 0 ? '已联系渠道核对流水' : ''
            }
          : null,
        createdAt: `${dateKey(day)}T02:10:00.000Z`
      });
    });
  });
}

const syncStats = [];
for (let day = 0; day < 7; day++) {
  const failCount = [2, 1, 0, 1, 0, 2, 0][day];
  const failures = [];
  if (failCount > 0) {
    failures.push({ productId: 'p7', name: '阳山水蜜桃 4 个装', reason: '库存字段类型不匹配（字符串 → 数字）', time: hoursAgo(day * 24 + 3) });
  }
  if (failCount > 1) {
    failures.push({ productId: 'p10', name: '每日坚果礼盒 750g', reason: '主图 URL 超时，图片下载失败', time: hoursAgo(day * 24 + 2) });
  }
  syncStats.push({
    date: dateKey(day),
    total: 19,
    success: 19 - failCount,
    fail: failCount,
    failures
  });
}

const config = {
  zbPayEnabled: true,
  merchantPaySwitch: { m1: true, m2: false, m3: true },
  syncStrategy: {
    mode: 'incremental',
    pushEnabled: true,
    pullCron: '0 */2 * * *',
    fullSyncEnabled: true,
    lastFullSyncAt: daysAgo(1)
  },
  fieldMapping: [
    { id: 'fm1', zbField: 'goods_name', localField: 'name', type: 'string', required: true },
    { id: 'fm2', zbField: 'goods_sn', localField: 'skuCode', type: 'string', required: true },
    { id: 'fm3', zbField: 'sale_price', localField: 'price', type: 'number', required: true },
    { id: 'fm4', zbField: 'stock_num', localField: 'stock', type: 'number', required: true },
    { id: 'fm5', zbField: 'goods_thumb', localField: 'images', type: 'array', required: false }
  ],
  paymentRouting: [
    { merchantId: 'm1', channel: 'zhongbing', priority: 1, enabled: true },
    { merchantId: 'm2', channel: 'wxpay', priority: 1, enabled: true },
    { merchantId: 'm3', channel: 'zhongbing', priority: 1, enabled: true }
  ],
  alertReceivers: [
    { id: 'ar1', name: '陈敏', phone: '13900001111', email: 'chenmin@zhongbing.com', channel: '短信' },
    { id: 'ar2', name: '刘洋', phone: '13900002222', email: 'liuyang@zhongbing.com', channel: '邮件' }
  ],
  freight: {
    m1: { base: 8, freeOver: 99 },
    m2: { base: 6, freeOver: 59 },
    m3: { base: 10, freeOver: 129 }
  },
  promotions: {
    m1: { threshold: 100, reduce: 10, label: '满 100 减 10' },
    m2: { threshold: 99, reduce: 5, label: '满 99 减 5' },
    m3: { threshold: 200, reduce: 20, label: '满 200 减 20' }
  }
};

const configLogs = [
  {
    id: 'cl1',
    module: '支付路由',
    operator: '平台超管',
    time: daysAgo(2),
    summary: '关闭【鲜果时光】中兵收银链路，切换为自有微信支付',
    before: { zbPayEnabled: true, merchantPaySwitch: { m1: true, m2: true, m3: true } },
    after: { zbPayEnabled: true, merchantPaySwitch: { m1: true, m2: false, m3: true } }
  },
  {
    id: 'cl2',
    module: '商品同步',
    operator: '平台超管',
    time: daysAgo(5),
    summary: '同步策略由「全量拉取」调整为「增量拉取」',
    before: { syncStrategy: { ...config.syncStrategy, mode: 'full' } },
    after: { syncStrategy: { ...config.syncStrategy, mode: 'incremental' } }
  }
];

const roles = [
  {
    id: 'role_super',
    name: '平台超级管理员',
    desc: '拥有全部菜单与数据权限',
    permissions: ['*'],
    dataScope: 'all',
    builtIn: true
  },
  {
    id: 'role_ops',
    name: '平台运营',
    desc: '商品审核、订单售后、对账报表',
    permissions: ['dashboard', 'products', 'audits', 'orders', 'reports', 'templates'],
    dataScope: 'all',
    builtIn: false
  },
  {
    id: 'role_merchant',
    name: '供应商运营',
    desc: '仅本商户商品、订单与售后数据',
    permissions: ['dashboard', 'products', 'audits', 'orders', 'reports'],
    dataScope: 'own',
    builtIn: false
  },
  {
    id: 'role_finance',
    name: '财务对账',
    desc: '对账报表与退款处理',
    permissions: ['dashboard', 'orders', 'reports'],
    dataScope: 'all',
    builtIn: false
  }
];

const logs = [
  {
    id: 'log1',
    operator: '平台超管',
    module: '商品审核',
    action: '批量审核通过',
    target: '本地商品 2 条',
    detail: '审核通过：有机压榨菜籽油 5L、海南贵妃芒 5 斤',
    ip: '10.20.31.8',
    time: daysAgo(4)
  },
  {
    id: 'log2',
    operator: '平台超管',
    module: '系统配置',
    action: '更新支付路由',
    target: '鲜果时光果蔬专营店',
    detail: '关闭中兵收银链路，切换为自有微信支付',
    ip: '10.20.31.8',
    time: daysAgo(2)
  },
  {
    id: 'log3',
    operator: '张伟（供应商运营）',
    module: '商品中心',
    action: '提交商品审核',
    target: '赣南脐橙 5 斤装',
    detail: '新增本地商品并提交平台审核',
    ip: '10.20.44.12',
    time: hoursAgo(30)
  },
  {
    id: 'log4',
    operator: '平台超管',
    module: '订单售后',
    action: '订单发货',
    target: 'ZB202611250003',
    detail: '顺丰速运 SF1234567890123',
    ip: '10.20.31.8',
    time: daysAgo(1.2)
  },
  {
    id: 'log5',
    operator: '平台超管',
    module: '模板与授权',
    action: '模板发版',
    target: '小程序模板 v1.2.0',
    detail: '新增双支付链路切换能力，发布至全部商户',
    ip: '10.20.31.8',
    time: daysAgo(12)
  },
  {
    id: 'log6',
    operator: '平台超管',
    module: '对账与报表',
    action: '差异工单指派',
    target: `${dateKey(0)} 中兵收银 · 中兵优选`,
    detail: '差异金额 12.8 元，指派给陈敏处理',
    ip: '10.20.31.8',
    time: hoursAgo(8)
  }
];

const templates = [
  {
    id: 't1',
    version: 'v1.2.0',
    status: 'released',
    releasedAt: daysAgo(12),
    operator: '平台超管',
    remark: '新增双支付链路切换、首页装修组件升级',
    isCurrent: true
  },
  {
    id: 't2',
    version: 'v1.1.0',
    status: 'rolled_back',
    releasedAt: daysAgo(40),
    rolledBackAt: daysAgo(12),
    operator: '平台超管',
    remark: '首页装修组件存在兼容问题，已回退',
    isCurrent: false
  },
  {
    id: 't3',
    version: 'v1.3.0-rc.1',
    status: 'draft',
    releasedAt: null,
    operator: '平台超管',
    remark: '购物车合并结算优化（灰度验证中）',
    isCurrent: false
  }
];

const authorization = {
  status: 'authorized',
  provider: '中兵微信服务商平台',
  appId: 'wx0001supplier',
  authorizedAt: daysAgo(180),
  expiresAt: new Date(Date.now() + 210 * 24 * 3600 * 1000).toISOString(),
  templateId: 't1',
  templateVersion: 'v1.2.0',
  verifiedAt: daysAgo(1)
};

export function seedData() {
  return {
    seq: 1000,
    merchants,
    categories,
    products,
    homeConfig,
    users,
    shopUsers,
    addresses,
    orders,
    refunds,
    audits,
    reconciliation,
    syncStats,
    config,
    configLogs,
    roles,
    logs,
    templates,
    authorization,
    carts: [],
    sessions: {}
  };
}
