# Vercel 部署说明

## 问题背景

在 Vercel 部署时遇到以下错误：
```
EROFS: read-only file system, open '/var/task/public/podcasts/podcast-1760401086050.mp3'
```

这是因为 Vercel 的部署环境使用只读文件系统，无法直接保存文件到本地。

## 解决方案

我们已经将音频存储方式从**本地文件保存**改为**Base64 Data URL**，这样可以：

1. ✅ 兼容 Vercel 等只读文件系统环境
2. ✅ 无需额外的云存储服务
3. ✅ 音频可以直接在浏览器中播放和下载
4. ✅ 不需要管理文件清理

## 技术实现

### 修改的文件

1. **`app/api/generate-audio/route.ts`**
   - 移除了 `fs/promises` 的 `writeFile` 和 `mkdir` 导入
   - 将音频 Buffer 转换为 Base64 Data URL
   - 直接返回 Data URL 而不是文件路径

2. **`lib/siliconflow.ts`**
   - 修改 `generatePodcastAudio` 函数返回类型从 `Promise<Buffer>` 改为 `Promise<string>`
   - 在函数内部将音频转换为 Base64 Data URL

3. **`app/api/generate-podcast/route.ts`**
   - 移除了文件系统相关的导入和代码
   - 直接使用返回的 Data URL

4. **`components/PodcastGenerator.tsx`**
   - 修改下载按钮，使用 JavaScript 创建临时链接来下载 Base64 音频

### Base64 Data URL 格式

```
data:audio/mpeg;base64,<base64_encoded_audio_data>
```

这种格式可以：
- 直接作为 `<audio>` 标签的 `src` 属性
- 通过 `<a>` 标签的 `download` 属性下载
- 无需服务器存储

## 注意事项

### 优点
- ✅ 完全兼容 Vercel 等 Serverless 环境
- ✅ 无需配置云存储服务
- ✅ 实现简单，维护成本低

### 限制
- ⚠️ Base64 编码会使数据大小增加约 33%
- ⚠️ 不适合非常大的音频文件（建议控制在 2MB 以内）
- ⚠️ 每次生成都需要重新请求，无法缓存

### 建议
- 控制对话长度在 300 字以内，生成的音频约 1-2MB
- 如果需要处理更大的音频文件，建议使用云存储服务（如 Vercel Blob、AWS S3 等）

## 部署步骤

1. **推送代码到 GitHub**
   ```bash
   git add .
   git commit -m "Fix: 使用 Base64 Data URL 解决 Vercel 只读文件系统问题"
   git push
   ```

2. **在 Vercel 部署**
   - Vercel 会自动检测到代码更新并重新部署
   - 无需额外配置

3. **测试**
   - 访问部署后的网站
   - 输入 API Key
   - 生成播客并测试播放和下载功能

## 未来优化建议

如果项目需要处理更大的音频文件或需要音频缓存，可以考虑：

1. **使用 Vercel Blob**
   ```bash
   npm install @vercel/blob
   ```
   - 优点：与 Vercel 深度集成，使用简单
   - 成本：按存储和流量计费

2. **使用 AWS S3**
   - 优点：成熟稳定，价格便宜
   - 缺点：需要配置 AWS 账号和权限

3. **使用 Cloudflare R2**
   - 优点：免费额度大，无出站流量费用
   - 缺点：需要 Cloudflare 账号

## 相关资源

- [Vercel 文件系统限制](https://vercel.com/docs/concepts/limits/overview#file-system)
- [Base64 编码](https://developer.mozilla.org/en-US/docs/Glossary/Base64)
- [Vercel Blob 文档](https://vercel.com/docs/storage/vercel-blob)
