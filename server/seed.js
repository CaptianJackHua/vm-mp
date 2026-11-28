import { uid, nowISO, hoursAgo, daysAgo, dateKey, img } from '../shared/utils.js';

const banners = {
  m1: [
    {
      id: 'b_m1_1',
      image: img(
        'traditional Chinese medicine dried herbs and roots arranged on wooden table, astragalus slices in ceramic dish, warm natural light, premium TCM e-commerce banner, clean composition',
        'landscape_16_9'
      ),
      title: '道地药材 · 中兵中医药',
      subtitle: 'GAP 基地直供 全程溯源',
      link: 'category:c1'
    },
    {
      id: 'b_m1_2',
      image: img(
        'premium dried astragalus root slices in ceramic bowl, traditional Chinese herbal medicine, warm sunlight, minimal high-end product banner',
        'landscape_16_9'
      ),
      title: '黄芪片新批次到仓',
      subtitle: '补气固表 每日一杯',
      link: 'product:p1'
    },
    {
      id: 'b_m1_3',
      image: img(
        'donkey hide gelatin cake in elegant gift box, Chinese herbal tonic, premium packaging, warm soft light, product banner',
        'landscape_16_9'
      ),
      title: '阿胶固元膏礼盒',
      subtitle: '冬季进补 满 300 减 50',
      link: 'product:p3'
    }
  ],
  m2: [
    {
      id: 'b_m2_1',
      image: img(
        'reishi mushroom spore powder and health supplement capsules on clean white background, natural green accents, pharmacy style premium banner',
        'landscape_16_9'
      ),
      title: '本草堂 · 营养保健',
      subtitle: '蓝帽认证 批次可查',
      link: 'category:c3'
    },
    {
      id: 'b_m2_2',
      image: img(
        'assorted health supplement gift box with capsules and amber bottles, clean studio light, premium pharmacy banner',
        'landscape_16_9'
      ),
      title: '免疫营养礼盒',
      subtitle: '送长辈的健康心意',
      link: 'product:p7'
    }
  ],
  m3: [
    {
      id: 'b_m3_1',
      image: img(
        'home wellness devices flat lay, neck massager, blood pressure monitor and moxibustion box on light gray background, clean medical style banner',
        'landscape_16_9'
      ),
      title: '颐养康健 · 家用理疗',
      subtitle: '二类器械备案 厂家直供',
      link: 'category:c4'
    },
    {
      id: 'b_m3_2',
      image: img(
        'smart neck massager on minimal desk, warm soft light, health tech product banner, clean composition',
        'landscape_16_9'
      ),
      title: '智能颈椎按摩仪',
      subtitle: '久坐族的肩颈放松',
      link: 'product:p12'
    }
  ]
};

const categories = [
  { id: 'c1', name: '中药饮片', icon: '🌿', sort: 1 },
  { id: 'c2', name: '参茸滋补', icon: '🌱', sort: 2 },
  { id: 'c3', name: '营养保健', icon: '🍯', sort: 3 },
  { id: 'c4', name: '康养器械', icon: '🩺', sort: 4 },
  { id: 'c5', name: '艾灸理疗', icon: '🔥', sort: 5 },
  { id: 'c6', name: '药食同源', icon: '🥣', sort: 6 }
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
    id: 'p1',
    name: '有机黄芪片 250g',
    subtitle: '甘肃陇西道地 · 切片均匀',
    categoryId: 'c1',
    merchantId: 'm1',
    source: 'zhongbing',
    price: 39.8,
    originPrice: 59.0,
    stock: 120,
    sales: 2380,
    unit: '罐',
    images: [
      img('dried astragalus root slices in a glass jar, traditional Chinese herbal medicine, warm natural light, clean product photography'),
      img('bundle of dried astragalus roots on wooden table, Chinese herbal medicine, rustic natural light')
    ],
    specs: [
      { label: '250g/罐', delta: 0 },
      { label: '500g/罐', delta: 32 }
    ],
    description: '甘肃陇西道地产区黄芪，切片均匀、色泽自然。每日取 5-8 片煮水或煲汤，补气固表，全程无硫熏。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(30)
  }),
  product({
    id: 'p2',
    name: '宁夏中宁枸杞 250g',
    subtitle: '头茬大果 · 多糖含量高',
    categoryId: 'c1',
    merchantId: 'm1',
    source: 'zhongbing',
    price: 45.9,
    originPrice: 59.9,
    stock: 0,
    sales: 860,
    unit: '袋',
    images: [
      img('dried red goji berries in ceramic bowl, Chinese wolfberry, bright natural light, premium herbal product photography'),
      img('goji berry orchard with ripe red berries in Ningxia China, morning sunlight')
    ],
    specs: [
      { label: '250g/袋', delta: 0 },
      { label: '500g/袋', delta: 35 }
    ],
    description: '宁夏中宁头茬枸杞，颗粒饱满、甜味自然，无添加染色。泡水、煮粥、煲汤皆宜。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(28)
  }),
  product({
    id: 'p3',
    name: '阿胶固元膏 300g',
    subtitle: '古法熬制 · 即食滋补',
    categoryId: 'c2',
    merchantId: 'm1',
    source: 'zhongbing',
    price: 129.0,
    originPrice: 169.0,
    stock: 300,
    sales: 1580,
    unit: '盒',
    images: [
      img('donkey hide gelatin cake with walnuts and sesame in gift box, Chinese herbal tonic, warm light, premium product photography'),
      img('sliced ejiao cake pieces on ceramic plate, dark brown, Chinese health food, close up')
    ],
    specs: [
      { label: '300g/盒', delta: 0 },
      { label: '600g/盒', delta: 118 }
    ],
    description: '东阿工艺慢火熬制，配以核桃仁、黑芝麻、黄酒，切块即食。每日 1-2 块，温水送服。',
    mirrorVersion: 'ZB-2026.10.18',
    createdAt: daysAgo(26)
  }),
  product({
    id: 'p4',
    name: '岷县当归片 200g',
    subtitle: '甘肃岷县 · 香气浓郁',
    categoryId: 'c1',
    merchantId: 'm1',
    source: 'local',
    price: 45.0,
    originPrice: 55.0,
    stock: 88,
    sales: 420,
    unit: '袋',
    images: [
      img('dried angelica sinensis slices in glass jar, Chinese herbal medicine, warm studio lighting, clean background'),
      img('dried angelica roots on bamboo mat, traditional Chinese medicine, natural light')
    ],
    description: '甘肃岷县当归切片，油润香气足，适合煲汤、炖鸡、煮水，是家庭常备的养血药材。',
    version: 3,
    createdAt: daysAgo(18)
  }),
  product({
    id: 'p5',
    name: '霍山石斛枫斗 100g',
    subtitle: '仿野生种植 · 胶质饱满',
    categoryId: 'c2',
    merchantId: 'm1',
    source: 'local',
    price: 199.0,
    originPrice: 259.0,
    stock: 200,
    sales: 0,
    unit: '盒',
    status: 'pending',
    version: 1,
    mirrorRefId: 'p17',
    images: [
      img('dried dendrobium officinale fengdou in elegant box, Chinese precious herbal medicine, clean studio light'),
      img('dendrobium plants growing on rock in Huoshan China, misty mountain, natural habitat')
    ],
    specs: [
      { label: '100g/盒', delta: 0 },
      { label: '200g/盒', delta: 180 }
    ],
    description: '霍山仿野生种植石斛，卷制枫斗，胶质饱满。可煮水、炖汤或直接嚼服。',
    createdAt: daysAgo(2)
  }),
  product({
    id: 'p6',
    name: '西洋参切片 100g',
    subtitle: '进口参源 · 薄片易泡',
    categoryId: 'c2',
    merchantId: 'm1',
    source: 'local',
    price: 159.0,
    originPrice: 199.0,
    stock: 40,
    sales: 0,
    unit: '罐',
    status: 'rejected',
    version: 1,
    mirrorRefId: 'p19',
    images: [
      img('american ginseng slices in glass jar, pale yellow herbal medicine, clean studio photography'),
      img('ginseng roots on rustic wooden board, natural light, Chinese herbal medicine')
    ],
    description: '进口参源西洋参，切薄片易冲泡，适合日常泡水，口感微苦回甘。',
    createdAt: daysAgo(5)
  }),
  product({
    id: 'p7',
    name: '破壁灵芝孢子粉 60 袋',
    subtitle: '赤芝孢子 · 破壁率 99%',
    categoryId: 'c3',
    merchantId: 'm2',
    source: 'zhongbing',
    price: 398.0,
    originPrice: 468.0,
    stock: 60,
    sales: 1290,
    unit: '盒',
    images: [
      img('reishi mushroom spore powder sachets and capsules in gift box, health supplement, clean white background, premium'),
      img('red reishi mushroom growing on wood, glossy surface, close up natural light')
    ],
    specs: [
      { label: '60 袋/盒', delta: 0 },
      { label: '120 袋/盒', delta: 360 }
    ],
    description: '赤芝孢子经低温物理破壁，破壁率 99%，独立小袋分装。每日 1-2 袋温水冲服。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(24)
  }),
  product({
    id: 'p8',
    name: '维生素 C 咀嚼片 100 片',
    subtitle: '甜橙味 · 每日一片',
    categoryId: 'c3',
    merchantId: 'm2',
    source: 'local',
    price: 69.9,
    originPrice: 89.0,
    stock: 150,
    sales: 980,
    unit: '瓶',
    status: 'approved',
    version: 2,
    images: [
      img('vitamin c chewable tablets bottle with orange, clean white background, health supplement product photography'),
      img('orange slices and vitamin tablets on light wooden table, fresh healthy lifestyle')
    ],
    description: '甜橙味咀嚼片，每片含维生素 C 100mg，蓝帽认证，适合日常补充。',
    createdAt: daysAgo(16)
  }),
  product({
    id: 'p9',
    name: '复合益生菌冻干粉 30 袋',
    subtitle: '10 种菌株 · 常温保存',
    categoryId: 'c3',
    merchantId: 'm2',
    source: 'zhongbing',
    price: 129.0,
    originPrice: 159.0,
    stock: 0,
    sales: 760,
    unit: '盒',
    images: [
      img('probiotic powder sachets in white box, health supplement, clean minimal product photography'),
      img('probiotic powder mixed in glass of water, morning light, healthy lifestyle photography')
    ],
    description: '10 种活性菌株复配，每袋活菌数 200 亿 CFU，独立铝箔袋常温保存，饭后冲服。',
    mirrorVersion: 'ZB-2026.09.20',
    createdAt: daysAgo(22)
  }),
  product({
    id: 'p10',
    name: '即食阿胶糕礼盒 500g',
    subtitle: '红枣核桃 · 独立小包',
    categoryId: 'c2',
    merchantId: 'm2',
    source: 'zhongbing',
    price: 99.0,
    originPrice: 129.0,
    stock: 90,
    sales: 2140,
    unit: '盒',
    images: [
      img('ejiao cake with red dates and walnuts in premium gift box, Chinese health food, warm studio light'),
      img('individually wrapped ejiao cake pieces arranged on table, dark brown, product photography')
    ],
    description: '阿胶配红枣、核桃、黑芝麻熬制，独立小包锁鲜，随身携带，每日一块。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(20)
  }),
  product({
    id: 'p11',
    name: '古法秋梨膏 300g',
    subtitle: '慢火熬制 · 无添加蔗糖',
    categoryId: 'c6',
    merchantId: 'm2',
    source: 'local',
    price: 59.8,
    originPrice: 79.9,
    stock: 25,
    sales: 0,
    unit: '瓶',
    status: 'pending',
    version: 1,
    images: [
      img('pear syrup in glass jar with fresh pears, amber color, Chinese traditional health food, warm light'),
      img('fresh pears on wooden table with honey, autumn harvest, natural light')
    ],
    description: '雪梨慢火熬制 12 小时，不加蔗糖与防腐剂，温水冲饮，秋冬润喉。',
    createdAt: daysAgo(1)
  }),
  product({
    id: 'p12',
    name: '智能颈椎按摩仪',
    subtitle: '热敷 + 脉冲 · 6 档力度',
    categoryId: 'c4',
    merchantId: 'm3',
    source: 'zhongbing',
    price: 299.0,
    originPrice: 399.0,
    stock: 500,
    sales: 3260,
    unit: '台',
    images: [
      img('smart neck massager device on minimal light gray background, health tech product photography, studio light'),
      img('person wearing neck massager while working at desk, comfortable, modern office, warm light')
    ],
    specs: [
      { label: '米白色', delta: 0 },
      { label: '深空灰', delta: 0 }
    ],
    description: '双脉冲 + 42℃ 热敷，6 档力度可调，久坐办公、低头族的肩颈放松之选。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(32)
  }),
  product({
    id: 'p13',
    name: '红外线理疗灯',
    subtitle: '远红外热敷 · 家用烤灯',
    categoryId: 'c4',
    merchantId: 'm3',
    source: 'local',
    price: 259.0,
    originPrice: 329.0,
    stock: 8,
    sales: 640,
    unit: '台',
    images: [
      img('infrared therapy lamp on adjustable stand, home physiotherapy device, clean white background, product photography'),
      img('infrared heat lamp in cozy living room, warm red glow, home wellness scene')
    ],
    description: '远红外理疗灯，可调节角度与高度，家用热敷理疗，二类医疗器械备案。',
    version: 2,
    createdAt: daysAgo(12)
  }),
  product({
    id: 'p14',
    name: '上臂式电子血压计',
    subtitle: '医用级精度 · 语音播报',
    categoryId: 'c4',
    merchantId: 'm3',
    source: 'zhongbing',
    price: 199.0,
    originPrice: 269.0,
    stock: 999,
    sales: 5620,
    unit: '台',
    images: [
      img('upper arm blood pressure monitor on white table, medical device, clean product photography'),
      img('elderly person measuring blood pressure at home, warm light, healthcare lifestyle')
    ],
    description: '上臂式电子血压计，一键测量、语音播报、双人记忆，适合家庭日常监测。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(35)
  }),
  product({
    id: 'p15',
    name: '无烟艾灸盒套装',
    subtitle: '控温滤烟 · 含 30 根艾柱',
    categoryId: 'c5',
    merchantId: 'm3',
    source: 'local',
    price: 128.0,
    originPrice: 168.0,
    stock: 120,
    sales: 0,
    unit: '套',
    status: 'pending',
    version: 1,
    mirrorRefId: 'p18',
    images: [
      img('moxibustion box set with moxa sticks on wooden table, traditional Chinese therapy, warm natural light'),
      img('person using moxibustion box on back at home, traditional Chinese medicine therapy, soft light')
    ],
    description: '控温滤烟艾灸盒，配 30 根三年陈艾柱，居家艾灸更省心。',
    createdAt: hoursAgo(52)
  }),
  product({
    id: 'p16',
    name: '艾草足浴包 30 包',
    subtitle: '三年陈艾 · 泡脚暖身',
    categoryId: 'c5',
    merchantId: 'm3',
    source: 'zhongbing',
    price: 49.0,
    originPrice: 69.0,
    stock: 0,
    sales: 380,
    unit: '袋',
    images: [
      img('herbal foot bath sachets with dried mugwort in linen bag, natural light, wellness product photography'),
      img('feet soaking in wooden bucket with herbal water, cozy home wellness scene, warm light')
    ],
    description: '三年陈艾配艾叶、生姜、红花，独立无纺布袋，煮泡皆可，睡前 20 分钟暖身。',
    mirrorVersion: 'ZB-2026.08.12',
    createdAt: daysAgo(40)
  }),
  product({
    id: 'p17',
    name: '有机黄芪片（中兵镜像）',
    subtitle: '中兵商城同款 · GAP 基地',
    categoryId: 'c1',
    merchantId: 'm1',
    source: 'zhongbing',
    price: 42.0,
    originPrice: 62.0,
    stock: 500,
    sales: 1860,
    unit: '罐',
    images: [
      img('dried astragalus slices in transparent jar, Chinese herbal medicine, clean e-commerce product photo')
    ],
    description: '中兵商城同款有机黄芪片，GAP 基地直供，标准分级。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(30)
  }),
  product({
    id: 'p18',
    name: '智能颈椎按摩仪（中兵镜像）',
    subtitle: '中兵商城同款 · 热敷脉冲',
    categoryId: 'c4',
    merchantId: 'm3',
    source: 'zhongbing',
    price: 329.0,
    originPrice: 429.0,
    stock: 300,
    sales: 720,
    unit: '台',
    images: [
      img('smart neck massager, premium product shot, light gray, studio lighting')
    ],
    description: '中兵商城同款智能颈椎按摩仪，热敷脉冲双模式。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(30)
  }),
  product({
    id: 'p19',
    name: '九蒸九晒黑芝麻丸 300g',
    subtitle: '中兵商城同款 · 低糖配方',
    categoryId: 'c6',
    merchantId: 'm1',
    source: 'zhongbing',
    price: 79.0,
    originPrice: 99.0,
    stock: 120,
    sales: 540,
    unit: '盒',
    images: [
      img('black sesame balls in gift box, Chinese health food, dark glossy surface, studio product photography')
    ],
    description: '中兵商城同款九蒸九晒黑芝麻丸，低糖配方，独立包装。',
    mirrorVersion: 'ZB-2026.11.01',
    createdAt: daysAgo(30)
  })
];

products.forEach((p) => {
  if (p.status !== 'approved') p.channelStatus = 'off';
});

const homeConfig = {
  m1: {
    themeColor: '#0f766e',
    slogan: '道地药材 · 康养之选',
    banners: banners.m1,
    announcements: [
      {
        id: 'an_m1_1',
        tag: '活动',
        title: '冬季进补节 · 参茸 8 折',
        desc: '11.20 - 12.10 参茸滋补品类满 300 减 50，阿胶固元膏同享',
        date: daysAgo(1),
        link: 'category:c2'
      },
      {
        id: 'an_m1_2',
        tag: '公告',
        title: '黄芪片新批次已到仓',
        desc: 'GAP 基地黄芪片检测报告同步上传，支持按批次查验',
        date: daysAgo(3),
        link: 'product:p1'
      },
      {
        id: 'an_m1_3',
        tag: '健康',
        title: '冬季养生：辨体质再进补',
        desc: '气虚、血虚进补方式不同，建议先咨询中医师再选滋补品',
        date: daysAgo(6),
        link: ''
      }
    ],
    intro: {
      title: '中兵优选中医药',
      desc:
        '深耕中医药供应链 12 年，与全国 20+ GAP 药材种植基地直连，中药饮片、参茸滋补品全程可溯源，为企业与家庭提供一站式健康方案。',
      tags: ['GAP 药材基地', '道地药材', '全程溯源', '无硫熏制'],
      stats: [
        { label: '合作基地', value: '20+' },
        { label: '在售 SKU', value: '600+' },
        { label: '服务企业', value: '2000+' }
      ],
      image: img(
        'traditional Chinese medicine pharmacy shelf with herbal drawers and glass jars, warm light, professional TCM supply chain'
      )
    }
  },
  m2: {
    themeColor: '#3f8f5f',
    slogan: '营养保健 · 科学补充',
    banners: banners.m2,
    announcements: [
      {
        id: 'an_m2_1',
        tag: '活动',
        title: '免疫营养季 · 第二件半价',
        desc: '破壁灵芝孢子粉、复合益生菌参与，满 500 再减 60',
        date: daysAgo(2),
        link: 'category:c3'
      },
      {
        id: 'an_m2_2',
        tag: '公告',
        title: '蓝帽批号可在线查验',
        desc: '每批次保健品均可在国家市监总局平台查询备案信息',
        date: daysAgo(4),
        link: ''
      },
      {
        id: 'an_m2_3',
        tag: '健康',
        title: '益生菌怎么吃更有效',
        desc: '饭后 30 分钟温水冲服，避免与抗生素同时服用',
        date: daysAgo(9),
        link: 'product:p9'
      }
    ],
    intro: {
      title: '本草堂营养保健',
      desc:
        '专注营养保健食品 10 年，自有 GMP 洁净车间，蓝帽批号齐全，每批次第三方检测报告随货可查，只做可长期服用的日常营养。',
      tags: ['GMP 车间', '蓝帽认证', '第三方检测', '批次可查'],
      stats: [
        { label: 'GMP 车间', value: '2 座' },
        { label: '蓝帽批号', value: '38 个' },
        { label: '复购用户', value: '12 万+' }
      ],
      image: img(
        'clean pharmaceutical production line with supplement bottles, GMP workshop, bright professional photography'
      )
    }
  },
  m3: {
    themeColor: '#b45309',
    slogan: '家用理疗 · 颐养康健',
    banners: banners.m3,
    announcements: [
      {
        id: 'an_m3_1',
        tag: '活动',
        title: '康养器械以旧换新',
        desc: '旧按摩仪折价 80 元，限颈椎按摩仪与红外理疗灯',
        date: daysAgo(1),
        link: 'product:p12'
      },
      {
        id: 'an_m3_2',
        tag: '公告',
        title: '二类医疗器械备案已公示',
        desc: '全系康养器械均在店铺公示备案凭证，支持扫码核验',
        date: daysAgo(5),
        link: 'category:c4'
      },
      {
        id: 'an_m3_3',
        tag: '健康',
        title: '艾灸前后这些细节要注意',
        desc: '饭后 1 小时施灸，灸后 2 小时内避免洗冷水澡',
        date: daysAgo(8),
        link: 'product:p15'
      }
    ],
    intro: {
      title: '颐养康健器械',
      desc:
        '专注家用康养器械研发与制造 8 年，自有工厂直供，二类医疗器械备案齐全，提供上门安装与一年质保，30 天无理由退换。',
      tags: ['二类器械备案', '厂家直供', '一年质保', '上门安装'],
      stats: [
        { label: '备案产品', value: '26 款' },
        { label: '服务家庭', value: '30 万+' },
        { label: '售后网点', value: '120+' }
      ],
      image: img(
        'modern home wellness device showroom with massage chairs and therapy lamps, clean bright retail photography'
      )
    }
  }
};

const merchants = [
  {
    id: 'm1',
    name: '中兵优选中医药供应链',
    shortName: '中兵中医药',
    appId: 'wx0001supplier',
    subject: '中兵优选中医药供应链管理有限公司',
    contact: '张伟',
    phone: '13800001111',
    status: 'active',
    settlement: { bank: '中国工商银行北京分行', account: '6222 **** **** 8888', cycle: 'T+1', rate: 0.6 },
    theme: { primary: '#0f766e' },
    freight: { base: 8, freeOver: 99 },
    createdAt: daysAgo(320)
  },
  {
    id: 'm2',
    name: '本草堂营养保健专营店',
    shortName: '本草堂',
    appId: 'wx0002fruit',
    subject: '北京本草堂健康科技有限公司',
    contact: '李娜',
    phone: '13800002222',
    status: 'active',
    settlement: { bank: '中国建设银行北京分行', account: '6217 **** **** 6666', cycle: 'T+3', rate: 0.6 },
    theme: { primary: '#3f8f5f' },
    freight: { base: 6, freeOver: 59 },
    createdAt: daysAgo(240)
  },
  {
    id: 'm3',
    name: '颐养康健器械旗舰店',
    shortName: '颐养康健',
    appId: 'wx0003digital',
    subject: '深圳市颐养康健医疗器械有限公司',
    contact: '王强',
    phone: '13800003333',
    status: 'active',
    settlement: { bank: '招商银行深圳分行', account: '6225 **** **** 3333', cycle: 'T+7', rate: 0.38 },
    theme: { primary: '#b45309' },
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
    items: [orderItem('p1', '250g/罐', 2), orderItem('p3', '300g/盒', 1)],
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
    items: [orderItem('p4', '标准装', 1), orderItem('p1', '500g/罐', 2)],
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
    items: [orderItem('p3', '300g/盒', 2)],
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
    items: [orderItem('p1', '250g/罐', 5), orderItem('p3', '300g/盒', 1)],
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
    items: [orderItem('p7', '60 袋/盒', 1), orderItem('p10', '标准装', 1)],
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
    items: [orderItem('p12', '米白色', 1), orderItem('p14', '标准装', 2)],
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
    reason: '少件/漏发 · 黄芪片少发 1 罐',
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
    reason: '商品破损 · 灵芝孢子粉外盒压瘪',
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
    reason: '粉末轻微结块',
    type: '仅退款',
    status: 'rejected',
    createdAt: daysAgo(17),
    handledAt: daysAgo(16.5),
    remark: '保健食品已签收 3 天，超出理赔时效',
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
    failures.push({ productId: 'p7', name: '破壁灵芝孢子粉 60 袋', reason: '库存字段类型不匹配（字符串 → 数字）', time: hoursAgo(day * 24 + 3) });
  }
  if (failCount > 1) {
    failures.push({ productId: 'p10', name: '即食阿胶糕礼盒 500g', reason: '主图 URL 超时，图片下载失败', time: hoursAgo(day * 24 + 2) });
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
    summary: '关闭【本草堂】中兵收银链路，切换为自有微信支付',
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
    detail: '审核通过：岷县当归片 200g、维生素 C 咀嚼片 100 片',
    ip: '10.20.31.8',
    time: daysAgo(4)
  },
  {
    id: 'log2',
    operator: '平台超管',
    module: '系统配置',
    action: '更新支付路由',
    target: '本草堂营养保健专营店',
    detail: '关闭中兵收银链路，切换为自有微信支付',
    ip: '10.20.31.8',
    time: daysAgo(2)
  },
  {
    id: 'log3',
    operator: '张伟（供应商运营）',
    module: '商品中心',
    action: '提交商品审核',
    target: '霍山石斛枫斗 100g',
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
