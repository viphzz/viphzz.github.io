// 导航链接配置：按分类组织，直接改这个文件即可
// 字段：name 名称 / desc 描述 / url 网址 / icon 图标(emoji) / color 主题色(可选)
window.NAV_DATA = [
  {
    category: "常用",
    icon: "⭐",
    links: [
      { name: "百度", desc: "中文搜索引擎", url: "https://www.baidu.com", icon: "🔍", color: "#2932e1" },
      { name: "Google", desc: "全球搜索引擎", url: "https://www.google.com", icon: "🌐", color: "#4285f4" },
      { name: "哔哩哔哩", desc: "视频学习娱乐", url: "https://www.bilibili.com", icon: "📺", color: "#fb7299" },
      { name: "知乎", desc: "问答社区", url: "https://www.zhihu.com", icon: "💬", color: "#0066ff" }
    ]
  },
  {
    category: "开发工具",
    icon: "🛠️",
    links: [
      { name: "GitHub", desc: "代码托管平台", url: "https://github.com", icon: "🐙", color: "#24292f" },
      { name: "Gitee", desc: "国内代码托管", url: "https://gitee.com", icon: "🥝", color: "#c71d23" },
      { name: "Stack Overflow", desc: "编程问答", url: "https://stackoverflow.com", icon: "📚", color: "#f48024" },
      { name: "MDN", desc: "Web 开发文档", url: "https://developer.mozilla.org", icon: "📖", color: "#000000" },
      { name: "npm", desc: "Node 包管理", url: "https://www.npmjs.com", icon: "📦", color: "#cb3837" }
    ]
  },
  {
    category: "AI 工具",
    icon: "🤖",
    links: [
      { name: "ChatGPT", desc: "对话式 AI", url: "https://chat.openai.com", icon: "✨", color: "#10a37f" },
      { name: "DeepSeek", desc: "国产大模型", url: "https://www.deepseek.com", icon: "🐳", color: "#4d6bfe" },
      { name: "通义千问", desc: "阿里大模型", url: "https://tongyi.aliyun.com", icon: "🧠", color: "#615ced" },
      { name: "Hugging Face", desc: "AI 模型社区", url: "https://huggingface.co", icon: "🤗", color: "#ffd21e" }
    ]
  },
  {
    category: "效率",
    icon: "⚡",
    links: [
      { name: "Notion", desc: "笔记与知识库", url: "https://www.notion.so", icon: "📝", color: "#000000" },
      { name: "腾讯文档", desc: "在线协作文档", url: "https://docs.qq.com", icon: "📄", color: "#2b7fff" },
      { name: "流程图", desc: "Draw.io 绘图", url: "https://app.diagrams.net", icon: "🔀", color: "#f5a623" },
      { name: "Remove.bg", desc: "一键抠图", url: "https://www.remove.bg", icon: "🖼️", color: "#5b4bfa" }
    ]
  },
  {
    category: "我的站点",
    icon: "🏠",
    links: [
      { name: "原博客", desc: "Hexo 博客备份", url: "https://viphzz.github.io", icon: "📰", color: "#6c5ce7" }
    ]
  }
];
