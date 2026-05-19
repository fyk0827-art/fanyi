# 一拍就知道 - 产品规范文档

## 1. 项目概述

- **产品名称**：一拍就知道
- **项目类型**：拍照识物 + 多语言学习 Web App
- **核心功能**：用户拍摄任意物品，AI识别后显示该物品在目标语言的说法和发音
- **技术架构**：Web前端 + Node.js后端

## 2. 技术方案

### 前端
- **技术栈**：HTML + CSS + JavaScript（原生）
- **部署方式**：静态文件，可部署到任意Web服务器

### 后端
- **技术栈**：Node.js + Express
- **功能**：
  - 物品识别（调用AI视觉接口）
  - 翻译（调用AI翻译接口）
  - 语音合成（调用TTS接口）
- **可配置项**：
  - AI API Key
  - AI Base URL
  - AI Model（可选）

## 3. 功能列表

### 3.1 语言选择
- 7种语言：日语、英语、韩语、法语、德语、西班牙语、意大利语
- 默认显示上次选择的语言（localStorage存储）
- 点击切换语言

### 3.2 拍照识别
- 调用摄像头拍照
- 上传图片到服务端进行AI识别
- 显示加载状态

### 3.3 结果展示
- 显示目标语言翻译
- 显示罗马音/拼音
- 发音按钮（调用TTS）

### 3.4 历史记录
- localStorage存储历史记录
- 显示物品图片、语言、翻译
- 支持删除单条记录
- 支持清空全部

### 3.5 服务端配置
- 提供配置页面
- 可配置AI Key和Base URL
- 配置持久化到文件

## 4. API接口

### POST /api/recognize
识别物品
```
Request: { image: base64 }
Response: { object: "物品名称(中文)" }
```

### POST /api/translate
翻译文本
```
Request: { text: "物品名称", from: "zh", to: "ja" }
Response: { translation: "翻译结果", romanization: "罗马音" }
```

### POST /api/speak
语音合成
```
Request: { text: "日文文本", lang: "ja" }
Response: { audio: base64音频 }
```

### GET /api/config
获取配置
```
Response: { apiKey: "***", baseUrl: "https://..." }
```

### POST /api/config
保存配置
```
Request: { apiKey: "...", baseUrl: "...", model: "..." }
Response: { success: true }
```

## 5. 页面结构

### 页面1：首页（语言选择）
- App标题
- 语言网格（7个选项）
- 底部导航

### 页面2：相机页
- 顶部：返回 + 语言标签
- 中间：取景框/上传按钮
- 底部：拍照大按钮

### 页面3：结果页
- 物品图片
- 目标语言大字
- 罗马音/拼音
- 发音按钮
- 收藏/继续拍按钮

### 页面4：历史页
- 历史列表
- 删除功能

### 页面5：设置页
- AI Key输入
- AI Base URL输入
- 保存按钮

## 6. 配色方案

- **主色**：#FFB088 → #FF8E72（桃橙渐变）
- **背景**：#FFF9F5（暖白）
- **文字**：#333333（深灰）
- **次要文字**：#999999（中灰）

## 7. 支持的语言

| 语言 | 代码 | 发音示例 |
|------|------|----------|
| 日语 | ja | いえ (ie) |
| 英语 | en | house |
| 韩语 | ko | 집 (jip) |
| 法语 | fr | maison |
| 德语 | de | Haus |
| 西班牙语 | es | casa |
| 意大利语 | it | casa |