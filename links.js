/*
 * QBING 导航数据配置
 * 修改业务或新增链接只需编辑此文件，无需改动 HTML / CSS / app.js。
 *
 * featured: true  -> 同时显示在首屏下方的“核心业务”大卡片中
 * category        -> 对应 categories 中的 id
 * icon            -> bag / sparkles / github / mail / globe / code / grid / user
 * theme           -> cyan / violet / blue / amber
 */
window.QBING_DATA = {
  categories: [
    { id: "all", label: "全部" },
    { id: "business", label: "我的业务" },
    { id: "personal", label: "个人链接" }
  ],
  links: [
    {
      id: "shop",
      featured: true,
      number: "01",
      eyebrow: "DIGITAL COMMERCE",
      category: "business",
      icon: "bag",
      theme: "cyan",
      name: "QBING 发卡网",
      action: "进入发卡网",
      description: "数字商品与在线服务选购入口，轻松找到你需要的内容。",
      url: "https://shop.qbing888.com",
      domain: "shop.qbing888.com",
      tags: ["数字商品", "便捷选购", "在线服务"]
    },
    {
      id: "api",
      featured: true,
      number: "02",
      eyebrow: "AI GATEWAY",
      category: "business",
      icon: "sparkles",
      theme: "violet",
      name: "QBING AI 中转站",
      action: "进入 AI 中转站",
      description: "面向开发者与 AI 应用的接口中转服务，让创意与模型能力轻松连接。",
      url: "https://api.qbing888.com",
      domain: "api.qbing888.com",
      tags: ["AI 接口", "开发者服务", "API 接入"]
    },
    {
      id: "github",
      featured: false,
      category: "personal",
      icon: "github",
      theme: "blue",
      name: "GitHub",
      description: "查看我的代码、项目与持续更新的技术足迹。",
      url: "https://github.com/viphzz",
      domain: "github.com/viphzz",
      tags: ["代码", "项目"]
    },
    {
      id: "mail",
      featured: false,
      category: "personal",
      icon: "mail",
      theme: "amber",
      name: "电子邮箱",
      description: "有想法、合作或问题，欢迎写信与我联系。",
      url: "mailto:viphzz07@163.com",
      domain: "viphzz07@163.com",
      tags: ["联系", "合作"]
    }
  ]
};
