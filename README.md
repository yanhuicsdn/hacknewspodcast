# HackerNews 播客生成器 🎙️

一个基于 Next.js 的自动化播客生成系统，可以抓取 HackerNews 最新科技资讯，使用 AI 将多条资讯整合生成简短的双人播客对谈内容（300字以内），并转换为音频播客。

## ✨ 功能特点

- 🔥 **自动抓取**：实时获取 HackerNews 热门资讯
- 🤖 **AI 整合对谈**：使用硅基流动的 DeepSeek-V3 模型将多条资讯整合成简短的双人对话（300字以内）
- 💬 **独立文案生成**：可单独生成播客对话文案，无需生成音频
- 🎵 **语音合成**：使用 MOSS-TTSD-v0.5 模型生成高质量播客音频
- 🎨 **现代界面**：基于 TailwindCSS 的美观响应式设计
- ⚡ **快速部署**：支持 Vercel 一键部署

## 🚀 快速开始

### 前置要求

- Node.js 18+ 
- 硅基流动 API Key（在 [硅基流动控制台](https://cloud.siliconflow.cn/account/ak) 获取）

### 安装步骤

1. **克隆项目**

```bash
cd /Users/yanhui/CascadeProjects/hackernews-podcast
```

2. **安装依赖**

```bash
npm install
```

3. **配置环境变量**

复制 `.env.local.example` 为 `.env.local`：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local` 文件，填入你的硅基流动 API Key：

```env
SILICONFLOW_API_KEY=your_api_key_here
```

4. **启动开发服务器**

```bash
npm run dev
```

5. **访问应用**

打开浏览器访问 [http://localhost:3000](http://localhost:3000)

## 📖 使用说明

1. **输入 API Key**：在页面顶部输入你的硅基流动 API Key（自动保存到本地浏览器，下次无需重复输入）
2. **选择资讯数量**：通过滑块选择要抓取的 HackerNews 资讯数量（3-10条）
3. **预览资讯**：点击"📰 预览资讯"按钮查看当前热门资讯
4. **生成对话文案**：点击"💬 生成对话文案"按钮，AI 将把所有资讯整合成一个简短的播客对话（300字以内）
5. **复制文案**：可以直接复制生成的对话文案使用
6. **生成完整播客**（可选）：点击"🎙️ 生成完整播客"按钮，系统将自动：
   - 抓取 HackerNews 热门资讯
   - 使用 AI 整合生成播客对谈内容
   - 将对谈内容转换为音频
7. **播放/下载**：生成完成后可以在线播放或下载播客音频

### 💡 提示

- API Key 会自动保存在浏览器本地存储中，下次访问无需重新输入
- 点击输入框旁边的 🗑️ 按钮可以清除已保存的 API Key

## 🏗️ 项目结构

```
hackernews-podcast/
├── app/
│   ├── api/                    # API 路由
│   │   ├── stories/           # 获取 HackerNews 资讯
│   │   ├── generate-dialogue/ # 生成播客对谈
│   │   ├── generate-audio/    # 生成音频（返回 Base64 Data URL）
│   │   └── generate-podcast/  # 一键生成完整播客
│   ├── globals.css            # 全局样式
│   ├── layout.tsx             # 根布局
│   └── page.tsx               # 首页
├── components/
│   └── PodcastGenerator.tsx   # 播客生成器组件
├── lib/
│   ├── types.ts               # TypeScript 类型定义
│   ├── hackernews.ts          # HackerNews API 封装
│   └── siliconflow.ts         # 硅基流动 API 封装
├── .env.local.example         # 环境变量示例
├── package.json               # 项目依赖
└── README.md                  # 项目文档
```

## 🔧 API 说明

### 硅基流动 API

本项目使用了硅基流动的以下服务：

1. **DeepSeek-V3**：用于生成播客对谈内容
   - 模型：`deepseek-ai/DeepSeek-V3`
   - 用途：将多条资讯整合生成简短的双人对话（300字以内）
   - 优势：推理速度快，生成质量高

2. **MOSS-TTSD-v0.5**：用于文本转语音
   - 模型：`fnlp/MOSS-TTSD-v0.5`
   - 用途：将对话文本转换为双人播客音频
   - 支持：中英文双语、语音克隆、长文本生成

### HackerNews API

使用 HackerNews 官方 API 获取资讯：
- 基础 URL：`https://hacker-news.firebaseio.com/v0`
- 端点：
  - `/topstories.json`：获取热门资讯 ID 列表
  - `/item/{id}.json`：获取单条资讯详情

## 🎨 技术栈

- **框架**：Next.js 15 (App Router)
- **语言**：TypeScript
- **样式**：TailwindCSS
- **图标**：Lucide React
- **HTTP 客户端**：Axios
- **AI 服务**：硅基流动 API

## 📝 开发说明

### 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start
```

### 环境变量

| 变量名 | 说明 | 必需 |
|--------|------|------|
| `SILICONFLOW_API_KEY` | 硅基流动 API Key | 否（可在界面输入） |

### API 路由

- `GET /api/stories?limit=5`：获取 HackerNews 资讯
- `POST /api/generate-dialogue`：生成播客对谈内容
- `POST /api/generate-audio`：生成播客音频
- `POST /api/generate-podcast`：一键生成完整播客

## 🚀 部署

### Vercel 部署

1. Fork 本项目到你的 GitHub
2. 在 [Vercel](https://vercel.com) 导入项目
3. 配置环境变量 `SILICONFLOW_API_KEY`
4. 点击部署

### 其他平台

本项目是标准的 Next.js 应用，可以部署到任何支持 Node.js 的平台。

## ⚠️ 注意事项

1. **API 配额**：硅基流动 API 有使用配额限制，请合理使用
2. **音频存储**：音频以 Base64 Data URL 格式返回，适用于 Vercel 等只读文件系统环境
3. **生成时间**：完整播客生成需要 30-60 秒，请耐心等待
4. **网络要求**：需要稳定的网络连接访问 HackerNews 和硅基流动 API
5. **音频大小**：由于使用 Base64 编码，音频文件会比原始文件大约 33%，建议控制对话长度在 300 字以内

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📮 联系方式

如有问题或建议，请提交 Issue。

---

**享受 AI 生成的播客体验！** 🎉
