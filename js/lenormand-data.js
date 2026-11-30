// ————————————————————————————————————————————————
// 雷诺曼 36 张 · 经典雷诺曼牌面
//
// 牌面来源：用户提供的示例牌组截图，按 36 张标准雷诺曼逐张裁切。
// 本地图片：assets/lenormand/cards/01.jpg — 36.jpg
// 裁切时去掉截图背景，只保留完整牌面（含牌组自带米色边框），
// 图片比例 160 × 250，与页面卡框比例一致，显示时不会出现额外留白。
//
// 与塔罗模块共用抽牌 / 翻牌 / 正逆位规则；
// 经典实体雷诺曼通常不区分逆位，这里为了与塔罗保持一致保留逆位关键词，
// 需要纯经典读法时只使用 upright 即可。
// ————————————————————————————————————————————————

const LENORMAND_CARDS = [
  { number: 1, id: "lenormand-01", name: "骑士", english: "Rider", image: "assets/lenormand/cards/01.jpg", upright: ["消息", "来访", "行动", "速度"], reversed: ["延迟", "消息受阻", "急躁", "停滞"] },
  { number: 2, id: "lenormand-02", name: "四叶草", english: "Clover", image: "assets/lenormand/cards/02.jpg", upright: ["幸运", "小确幸", "机会", "轻松"], reversed: ["短暂好运", "错失机会", "侥幸", "不稳定"] },
  { number: 3, id: "lenormand-03", name: "船", english: "Ship", image: "assets/lenormand/cards/03.jpg", upright: ["旅行", "远方", "探索", "商业"], reversed: ["旅程延迟", "停滞", "迷失方向", "远方消息受阻"] },
  { number: 4, id: "lenormand-04", name: "房子", english: "House", image: "assets/lenormand/cards/04.jpg", upright: ["家", "稳定", "安全", "根基"], reversed: ["家庭压力", "不稳定", "疏离", "搬迁"] },
  { number: 5, id: "lenormand-05", name: "树", english: "Tree", image: "assets/lenormand/cards/05.jpg", upright: ["健康", "成长", "长久", "生命力"], reversed: ["健康问题", "停滞", "消耗", "根基不稳"] },
  { number: 6, id: "lenormand-06", name: "云", english: "Clouds", image: "assets/lenormand/cards/06.jpg", upright: ["困惑", "不确定", "阴霾", "情绪"], reversed: ["云开雾散", "清醒", "短暂困扰", "真相浮现"] },
  { number: 7, id: "lenormand-07", name: "蛇", english: "Snake", image: "assets/lenormand/cards/07.jpg", upright: ["诱惑", "复杂", "谎言", "转变"], reversed: ["识破谎言", "解脱", "复杂关系", "警觉"] },
  { number: 8, id: "lenormand-08", name: "棺材", english: "Coffin", image: "assets/lenormand/cards/08.jpg", upright: ["结束", "停滞", "转化", "休息"], reversed: ["结束延迟", "难以放下", "复苏", "转机"] },
  { number: 9, id: "lenormand-09", name: "花束", english: "Bouquet", image: "assets/lenormand/cards/09.jpg", upright: ["礼物", "喜悦", "赞美", "美好"], reversed: ["表面美好", "虚荣", "失望", "错过的礼物"] },
  { number: 10, id: "lenormand-10", name: "镰刀", english: "Scythe", image: "assets/lenormand/cards/10.jpg", upright: ["切断", "决断", "突然", "收获"], reversed: ["意外", "拖延", "反复", "伤害"] },
  { number: 11, id: "lenormand-11", name: "鞭子", english: "Whip", image: "assets/lenormand/cards/11.jpg", upright: ["争执", "重复", "激情", "冲突"], reversed: ["和解", "停止内耗", "冷静", "冲突升级"] },
  { number: 12, id: "lenormand-12", name: "鸟", english: "Birds", image: "assets/lenormand/cards/12.jpg", upright: ["消息", "沟通", "社交", "焦虑"], reversed: ["流言", "沟通不畅", "嘈杂", "坏消息"] },
  { number: 13, id: "lenormand-13", name: "孩童", english: "Child", image: "assets/lenormand/cards/13.jpg", upright: ["新开始", "纯真", "小事", "成长"], reversed: ["幼稚", "不成熟", "责任", "成长受阻"] },
  { number: 14, id: "lenormand-14", name: "狐狸", english: "Fox", image: "assets/lenormand/cards/14.jpg", upright: ["狡黠", "策略", "警惕", "工作"], reversed: ["欺骗", "自欺", "疲惫", "失策"] },
  { number: 15, id: "lenormand-15", name: "熊", english: "Bear", image: "assets/lenormand/cards/15.jpg", upright: ["力量", "权威", "保护", "资源"], reversed: ["控制", "压迫", "权力斗争", "消耗"] },
  { number: 16, id: "lenormand-16", name: "星星", english: "Star", image: "assets/lenormand/cards/16.jpg", upright: ["希望", "指引", "灵感", "愿望"], reversed: ["失望", "失去方向", "迷茫", "愿望落空"] },
  { number: 17, id: "lenormand-17", name: "鹳", english: "Stork", image: "assets/lenormand/cards/17.jpg", upright: ["变化", "迁徙", "新阶段", "消息"], reversed: ["抗拒改变", "停滞", "计划推迟", "不安"] },
  { number: 18, id: "lenormand-18", name: "狗", english: "Dog", image: "assets/lenormand/cards/18.jpg", upright: ["忠诚", "友谊", "信任", "陪伴"], reversed: ["背叛", "依赖", "失信", "孤独"] },
  { number: 19, id: "lenormand-19", name: "塔", english: "Tower", image: "assets/lenormand/cards/19.jpg", upright: ["机构", "权威", "边界", "独立"], reversed: ["孤立", "制度束缚", "打破边界", "疏离"] },
  { number: 20, id: "lenormand-20", name: "花园", english: "Garden", image: "assets/lenormand/cards/20.jpg", upright: ["社交", "公开", "聚会", "人脉"], reversed: ["社交疲劳", "隐私", "谣言", "疏远"] },
  { number: 21, id: "lenormand-21", name: "山", english: "Mountain", image: "assets/lenormand/cards/21.jpg", upright: ["阻碍", "延迟", "挑战", "冷淡"], reversed: ["障碍解除", "转机", "耐心", "松动"] },
  { number: 22, id: "lenormand-22", name: "道路", english: "Paths", image: "assets/lenormand/cards/22.jpg", upright: ["选择", "决定", "道路", "分岔"], reversed: ["犹豫", "走错方向", "无法决定", "回头"] },
  { number: 23, id: "lenormand-23", name: "老鼠", english: "Mice", image: "assets/lenormand/cards/23.jpg", upright: ["消耗", "焦虑", "损失", "压力"], reversed: ["止损", "恢复", "释然", "问题浮现"] },
  { number: 24, id: "lenormand-24", name: "心", english: "Heart", image: "assets/lenormand/cards/24.jpg", upright: ["爱", "感情", "真心", "和谐"], reversed: ["伤心", "冷漠", "情感受阻", "失望"] },
  { number: 25, id: "lenormand-25", name: "戒指", english: "Ring", image: "assets/lenormand/cards/25.jpg", upright: ["承诺", "契约", "关系", "循环"], reversed: ["毁约", "分离", "束缚", "重新考虑"] },
  { number: 26, id: "lenormand-26", name: "书", english: "Book", image: "assets/lenormand/cards/26.jpg", upright: ["秘密", "知识", "学习", "未揭晓"], reversed: ["秘密揭露", "隐瞒", "未知", "打开心扉"] },
  { number: 27, id: "lenormand-27", name: "信", english: "Letter", image: "assets/lenormand/cards/27.jpg", upright: ["消息", "文件", "沟通", "信息"], reversed: ["延迟消息", "误解", "坏消息", "沟通中断"] },
  { number: 28, id: "lenormand-28", name: "男人", english: "Man", image: "assets/lenormand/cards/28.jpg", upright: ["男性", "行动", "自我", "目标"], reversed: ["冲动", "逃避责任", "方向不明", "软弱"] },
  { number: 29, id: "lenormand-29", name: "女人", english: "Woman", image: "assets/lenormand/cards/29.jpg", upright: ["女性", "直觉", "包容", "关系"], reversed: ["情绪化", "依赖", "自我怀疑", "失衡"] },
  { number: 30, id: "lenormand-30", name: "百合花", english: "Lily", image: "assets/lenormand/cards/30.jpg", upright: ["平静", "成熟", "修养", "年长"], reversed: ["虚假平静", "冷漠", "衰老", "压抑"] },
  { number: 31, id: "lenormand-31", name: "太阳", english: "Sun", image: "assets/lenormand/cards/31.jpg", upright: ["成功", "活力", "喜悦", "清晰"], reversed: ["暂时受阻", "过度乐观", "疲惫", "阴影"] },
  { number: 32, id: "lenormand-32", name: "月亮", english: "Moon", image: "assets/lenormand/cards/32.jpg", upright: ["情感", "直觉", "梦境", "潜意识"], reversed: ["情绪波动", "幻觉", "不安", "夜晚"] },
  { number: 33, id: "lenormand-33", name: "钥匙", english: "Key", image: "assets/lenormand/cards/33.jpg", upright: ["关键", "解决", "开启", "确认"], reversed: ["找不到答案", "闭塞", "错误选择", "机会流失"] },
  { number: 34, id: "lenormand-34", name: "鱼", english: "Fish", image: "assets/lenormand/cards/34.jpg", upright: ["财富", "流动", "丰盛", "商业"], reversed: ["财务压力", "流失", "贪婪", "不稳定"] },
  { number: 35, id: "lenormand-35", name: "锚", english: "Anchor", image: "assets/lenormand/cards/35.jpg", upright: ["稳定", "安全感", "坚持", "目标"], reversed: ["停滞", "固执", "失去方向", "动摇"] },
  { number: 36, id: "lenormand-36", name: "十字架", english: "Cross", image: "assets/lenormand/cards/36.jpg", upright: ["负担", "信仰", "考验", "命运"], reversed: ["放下负担", "解脱", "逃避", "试炼结束"] }
].map((card) => ({
  ...card,
  suit: "lenormand",
  suitName: "雷诺曼",
  symbol: "✦",
  rankLabel: String(card.number)
}));

window.LENORMAND_CARDS = LENORMAND_CARDS;
window.LENORMAND_SPREADS = {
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
