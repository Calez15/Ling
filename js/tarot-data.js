// ————————————————————————————————————————————————
// 塔罗牌数据 · 标准韦特 78 张
//
// 牌面图片：已内置经典韦特 1910 牌面，资源位于：
//   assets/tarot/cards/major-00.jpg
//   assets/tarot/cards/wands-01.jpg
//   ...
// 如需替换牌面，把对应卡的 image 改为自己的图片路径即可。
// 推荐尺寸 400 × 680（竖版）；image 为空时会回退到牌名占位牌面。
//
// 牌意修改：直接编辑 upright / reversed 数组。
// ————————————————————————————————————————————————

const TAROT_MAJOR = [
  { id: "major-00", name: "愚者", number: 0, upright: ["新的开始", "冒险", "自由", "纯真"], reversed: ["鲁莽", "逃避", "停滞", "轻率"] },
  { id: "major-01", name: "魔术师", number: 1, upright: ["创造", "行动", "资源", "显化"], reversed: ["欺骗", "拖延", "能力未用", "操控"] },
  { id: "major-02", name: "女祭司", number: 2, upright: ["直觉", "潜意识", "静观", "秘密"], reversed: ["忽视直觉", "隐瞒", "疏离", "混乱"] },
  { id: "major-03", name: "女皇", number: 3, upright: ["丰盛", "滋养", "感官", "孕育"], reversed: ["依赖", "过度付出", "停滞", "缺乏滋养"] },
  { id: "major-04", name: "皇帝", number: 4, upright: ["秩序", "权威", "稳定", "责任"], reversed: ["控制", "僵化", "独断", "失控"] },
  { id: "major-05", name: "教皇", number: 5, upright: ["传统", "指引", "信仰", "学习"], reversed: ["教条", "反叛", "误导", "脱离传统"] },
  { id: "major-06", name: "恋人", number: 6, upright: ["爱", "选择", "联结", "和谐"], reversed: ["失衡", "犹豫", "分离", "价值冲突"] },
  { id: "major-07", name: "战车", number: 7, upright: ["前进", "意志", "胜利", "掌控"], reversed: ["失控", "方向不明", "受阻", "冲动"] },
  { id: "major-08", name: "力量", number: 8, upright: ["勇气", "耐心", "温柔的力量", "自信"], reversed: ["自我怀疑", "失控", "勉强", "消耗"] },
  { id: "major-09", name: "隐士", number: 9, upright: ["独处", "内省", "寻找", "智慧"], reversed: ["孤立", "逃避", "迷惘", "过度封闭"] },
  { id: "major-10", name: "命运之轮", number: 10, upright: ["转折", "周期", "机遇", "变化"], reversed: ["停滞", "抗拒变化", "坏运气", "重复循环"] },
  { id: "major-11", name: "正义", number: 11, upright: ["公平", "真相", "因果", "抉择"], reversed: ["不公", "逃避责任", "偏见", "失衡"] },
  { id: "major-12", name: "倒吊人", number: 12, upright: ["暂停", "换位", "臣服", "顿悟"], reversed: ["拖延", "无谓牺牲", "固执", "行动受阻"] },
  { id: "major-13", name: "死神", number: 13, upright: ["结束", "转化", "放下", "重生"], reversed: ["抗拒结束", "停滞", "循环", "难以放手"] },
  { id: "major-14", name: "节制", number: 14, upright: ["平衡", "调和", "耐心", "疗愈"], reversed: ["失衡", "过度", "急躁", "消耗"] },
  { id: "major-15", name: "恶魔", number: 15, upright: ["欲望", "束缚", "阴影", "执念"], reversed: ["解脱", "觉察", "打破束缚", "重获自由"] },
  { id: "major-16", name: "高塔", number: 16, upright: ["突变", "崩塌", "觉醒", "清理"], reversed: ["避免崩塌", "延迟改变", "内在动摇", "恐惧"] },
  { id: "major-17", name: "星星", number: 17, upright: ["希望", "疗愈", "灵感", "信念"], reversed: ["失望", "失去方向", "自我怀疑", "灵感枯竭"] },
  { id: "major-18", name: "月亮", number: 18, upright: ["潜意识", "幻象", "不安", "直觉"], reversed: ["迷雾散去", "真相浮现", "释放恐惧", "混乱结束"] },
  { id: "major-19", name: "太阳", number: 19, upright: ["喜悦", "成功", "活力", "清晰"], reversed: ["延迟的快乐", "过度乐观", "疲惫", "阴影"] },
  { id: "major-20", name: "审判", number: 20, upright: ["觉醒", "召唤", "评估", "重生"], reversed: ["自我怀疑", "逃避召唤", "旧事纠缠", "迟迟不决"] },
  { id: "major-21", name: "世界", number: 21, upright: ["完成", "圆满", "整合", "旅程"], reversed: ["未完成", "拖延", "缺口", "新的循环"] }
];

// 小阿卡纳按「王牌 → 十 → 侍从 → 骑士 → 王后 → 国王」排列。
const TAROT_MINOR_RANKS = [
  { number: 1, label: "王牌" },
  { number: 2, label: "二" },
  { number: 3, label: "三" },
  { number: 4, label: "四" },
  { number: 5, label: "五" },
  { number: 6, label: "六" },
  { number: 7, label: "七" },
  { number: 8, label: "八" },
  { number: 9, label: "九" },
  { number: 10, label: "十" },
  { number: 11, label: "侍从" },
  { number: 12, label: "骑士" },
  { number: 13, label: "王后" },
  { number: 14, label: "国王" }
];

const TAROT_SUITS = [
  {
    id: "wands",
    name: "权杖",
    symbol: "♣",
    element: "火",
    meanings: [
      { upright: ["灵感", "起点", "热情", "潜力"], reversed: ["延迟", "动力不足", "受阻", "错失"] },
      { upright: ["规划", "远见", "选择", "扩张"], reversed: ["计划落空", "恐惧未知", "犹豫", "局限"] },
      { upright: ["扩展", "等待成果", "远航", "合作"], reversed: ["延迟", "目光短浅", "阻碍", "计划受挫"] },
      { upright: ["庆祝", "稳定", "归属", "里程碑"], reversed: ["不安", "过渡", "家庭摩擦", "庆祝延迟"] },
      { upright: ["竞争", "冲突", "磨合", "挑战"], reversed: ["回避冲突", "内耗", "和解", "竞争结束"] },
      { upright: ["胜利", "认可", "自信", "成功"], reversed: ["缺乏认可", "自负", "失败", "期待落空"] },
      { upright: ["防守", "坚持", "立场", "压力"], reversed: ["放弃", "疲于应付", "妥协", "失去优势"] },
      { upright: ["加速", "消息", "进展", "行动"], reversed: ["延迟", "混乱", "消息受阻", "急躁"] },
      { upright: ["坚持", "韧性", "最后阶段", "防备"], reversed: ["疲惫", "放弃", "多疑", "透支"] },
      { upright: ["重担", "责任", "压力", "收尾"], reversed: ["放下负担", "逃避责任", "过劳", "释然"] },
      { upright: ["热情", "探索", "新消息", "好奇"], reversed: ["三分钟热度", "幼稚", "坏消息", "方向不明"] },
      { upright: ["行动", "冒险", "冲劲", "变化"], reversed: ["冲动", "鲁莽", "中途而废", "失控"] },
      { upright: ["自信", "魅力", "热情", "独立"], reversed: ["嫉妒", "控制欲", "自我怀疑", "消耗"] },
      { upright: ["领导", "远见", "魄力", "创业"], reversed: ["专横", "冲动", "目标不清", "权力滥用"] }
    ]
  },
  {
    id: "cups",
    name: "圣杯",
    symbol: "♥",
    element: "水",
    meanings: [
      { upright: ["新感情", "直觉", "疗愈", "满溢"], reversed: ["情感封闭", "空虚", "压抑", "错过"] },
      { upright: ["联结", "互相吸引", "合作", "和谐"], reversed: ["失衡", "分离", "猜疑", "关系紧张"] },
      { upright: ["友谊", "庆祝", "共享", "支持"], reversed: ["孤立", "过度社交", "小团体", "友谊裂痕"] },
      { upright: ["倦怠", "内省", "重新评估", "机会"], reversed: ["重燃兴趣", "抓住机会", "走出停滞", "接受"] },
      { upright: ["失落", "遗憾", "悲伤", "执念"], reversed: ["接受", "释怀", "疗愈", "向前看"] },
      { upright: ["怀旧", "纯真", "回忆", "温柔"], reversed: ["沉溺过去", "无法前进", "旧伤", "成长"] },
      { upright: ["选择", "幻想", "诱惑", "迷茫"], reversed: ["看清现实", "决定", "聚焦", "幻灭"] },
      { upright: ["离开", "寻找意义", "放下", "旅程"], reversed: ["害怕改变", "停滞", "回头", "逃避"] },
      { upright: ["满足", "愿望成真", "享受", "感恩"], reversed: ["不满足", "过度享乐", "空欢喜", "贪心"] },
      { upright: ["家庭", "幸福", "圆满", "归属"], reversed: ["家庭失和", "理想破灭", "疏离", "价值观冲突"] },
      { upright: ["感性", "好奇", "消息", "灵感"], reversed: ["情绪化", "逃避", "不成熟", "坏消息"] },
      { upright: ["浪漫", "邀请", "追随内心", "想象力"], reversed: ["不切实际", "情绪化", "欺骗", "失望"] },
      { upright: ["共情", "温柔", "直觉", "包容"], reversed: ["情绪淹没", "依赖", "过度敏感", "自我牺牲"] },
      { upright: ["情感成熟", "包容", "外交", "稳定"], reversed: ["情绪操控", "冷漠", "压抑", "不稳定"] }
    ]
  },
  {
    id: "swords",
    name: "宝剑",
    symbol: "♠",
    element: "风",
    meanings: [
      { upright: ["清晰", "真相", "突破", "决断"], reversed: ["混乱", "误判", "沟通不畅", "真相被掩盖"] },
      { upright: ["僵局", "选择", "平衡", "回避"], reversed: ["打破僵局", "决定", "信息过载", "焦虑"] },
      { upright: ["心碎", "悲伤", "分离", "痛苦"], reversed: ["疗愈", "释放", "原谅", "走出伤痛"] },
      { upright: ["休息", "恢复", "静养", "暂停"], reversed: ["疲惫", "无法休息", "重新行动", "焦虑"] },
      { upright: ["冲突", "胜负", "争执", "代价"], reversed: ["和解", "放下争胜", "余波", "双输"] },
      { upright: ["过渡", "远离风暴", "疗愈", "前行"], reversed: ["滞留", "旧问题", "无法放下", "反复"] },
      { upright: ["策略", "隐蔽", "谨慎", "独立"], reversed: ["坦诚", "被揭穿", "自欺", "计划失败"] },
      { upright: ["限制", "束缚", "恐惧", "自我设限"], reversed: ["解脱", "新视角", "突破", "自由"] },
      { upright: ["焦虑", "失眠", "担忧", "内耗"], reversed: ["释放焦虑", "寻求帮助", "真相", "恢复"] },
      { upright: ["结束", "谷底", "放下", "新开始"], reversed: ["触底反弹", "恢复", "抵抗结束", "余痛"] },
      { upright: ["好奇", "观察", "新想法", "学习"], reversed: ["多疑", "口舌", "计划不周", "分心"] },
      { upright: ["迅速", "直接", "行动", "辩论"], reversed: ["鲁莽", "攻击性", "急躁", "方向错误"] },
      { upright: ["理性", "独立", "清晰", "边界"], reversed: ["冷漠", "刻薄", "过度批判", "孤立"] },
      { upright: ["逻辑", "权威", "公正", "决断"], reversed: ["专断", "冷酷", "滥用理性", "偏见"] }
    ]
  },
  {
    id: "pentacles",
    name: "星币",
    symbol: "♦",
    element: "土",
    meanings: [
      { upright: ["新机会", "资源", "稳定", "丰盛"], reversed: ["机会流失", "财务不稳", "贪婪", "延迟"] },
      { upright: ["平衡", "多任务", "灵活", "适应"], reversed: ["失衡", "混乱", "财务压力", "拖延"] },
      { upright: ["合作", "技艺", "建设", "认可"], reversed: ["团队不和", "质量不足", "缺乏认可", "返工"] },
      { upright: ["稳定", "保守", "掌控", "安全"], reversed: ["放手", "过度控制", "贪婪", "失去安全感"] },
      { upright: ["匮乏", "孤立", "困难", "求助"], reversed: ["转机", "接受帮助", "恢复", "走出困境"] },
      { upright: ["给予", "接受", "慷慨", "平衡"], reversed: ["失衡", "施舍", "债务", "依赖"] },
      { upright: ["耐心", "评估", "长期", "耕耘"], reversed: ["急躁", "无效投入", "放弃", "回报延迟"] },
      { upright: ["精进", "专注", "学习", "重复"], reversed: ["倦怠", "完美主义", "缺乏进步", "分心"] },
      { upright: ["独立", "丰足", "自律", "享受"], reversed: ["过度工作", "财务依赖", "虚荣", "失衡"] },
      { upright: ["传承", "家庭", "长期稳定", "财富"], reversed: ["家庭纠纷", "财务风险", "短视", "传统束缚"] },
      { upright: ["学习", "务实", "新计划", "机会"], reversed: ["拖延", "不切实际", "计划受阻", "缺乏专注"] },
      { upright: ["稳健", "勤奋", "可靠", "进展"], reversed: ["停滞", "固执", "过度谨慎", "拖延"] },
      { upright: ["务实", "滋养", "安全感", "丰盛"], reversed: ["过度操心", "物质依赖", "失衡", "忽视自我"] },
      { upright: ["财富", "稳定", "成就", "管理"], reversed: ["贪婪", "固执", "物质主义", "管理不善"] }
    ]
  }
];

const TAROT_ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];

const TAROT_MAJOR_CARDS = TAROT_MAJOR.map((card, index) => ({
  id: card.id,
  name: card.name,
  suit: "major",
  suitName: "大阿卡纳",
  element: "灵",
  symbol: "✦",
  number: index,
  rankLabel: TAROT_ROMAN[index],
  image: `assets/tarot/cards/${card.id}.jpg`,
  upright: card.upright,
  reversed: card.reversed
}));

const TAROT_MINOR_CARDS = TAROT_SUITS.flatMap((suit) =>
  TAROT_MINOR_RANKS.map((rank, index) => ({
    id: `${suit.id}-${String(rank.number).padStart(2, "0")}`,
    name: `${suit.name}${rank.label}`,
    suit: suit.id,
    suitName: suit.name,
    element: suit.element,
    symbol: suit.symbol,
    number: rank.number,
    rankLabel: rank.number <= 10 ? String(rank.number) : rank.label,
    image: `assets/tarot/cards/${suit.id}-${String(rank.number).padStart(2, "0")}.jpg`,
    upright: suit.meanings[index].upright,
    reversed: suit.meanings[index].reversed
  }))
);

window.TAROT_CARDS = TAROT_MAJOR_CARDS.concat(TAROT_MINOR_CARDS);

window.TAROT_SPREADS = {
  single: {
    name: "单张牌",
    subtitle: "每日指引",
    count: 1,
    positions: [{ key: "guide", label: "今日指引" }]
  },
  three: {
    name: "三张牌",
    subtitle: "过去 / 现在 / 未来",
    count: 3,
    positions: [
      { key: "past", label: "过去" },
      { key: "present", label: "现在" },
      { key: "future", label: "未来" }
    ]
  }
};
