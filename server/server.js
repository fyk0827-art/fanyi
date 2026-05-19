const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// 配置文件路径
const CONFIG_FILE = path.join(__dirname, 'config.json');

// 中间件
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../public')));

// 读取配置
function getConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    }
  } catch (e) {}
  return { apiKey: '', baseUrl: '', model: 'gpt-4o' };
}

// 保存配置
function saveConfig(config) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

// AI API 调用封装
async function callAI(config, endpoint, payload) {
  const url = `${config.baseUrl}${endpoint}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify(payload)
  });
  
  if (!response.ok) {
    throw new Error(`API调用失败: ${response.status}`);
  }
  
  return response.json();
}

// 获取配置
app.get('/api/config', (req, res) => {
  const config = getConfig();
  // 隐藏API Key
  res.json({
    apiKey: config.apiKey ? '***' + config.apiKey.slice(-4) : '',
    baseUrl: config.baseUrl,
    model: config.model,
    configured: !!config.apiKey
  });
});

// 保存配置
app.post('/api/config', (req, res) => {
  const { apiKey, baseUrl, model } = req.body;
  
  if (!apiKey || !baseUrl) {
    return res.status(400).json({ error: 'API Key和Base URL不能为空' });
  }
  
  saveConfig({ apiKey, baseUrl, model: model || 'gpt-4o' });
  res.json({ success: true });
});

// 物品识别
app.post('/api/recognize', async (req, res) => {
  try {
    const config = getConfig();
    if (!config.apiKey || !config.baseUrl) {
      return res.status(400).json({ error: '请先配置AI服务' });
    }
    
    const { image } = req.body;
    
    const result = await callAI(config, '/v1/chat/completions', {
      model: config.model,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: '请识别这张图片中的物品，用中文回答物品名称。例如：苹果、香蕉、房子、汽车等。只需要回答物品名称，不要其他内容。'
            },
            {
              type: 'image_url',
              image_url: { url: `data:image/jpeg;base64,${image}` }
            }
          ]
        }
      ],
      max_tokens: 100
    });
    
    const objectName = result.choices[0].message.content.trim();
    res.json({ object: objectName });
    
  } catch (error) {
    console.error('识别失败:', error);
    res.status(500).json({ error: error.message });
  }
});

// 翻译
app.post('/api/translate', async (req, res) => {
  try {
    const config = getConfig();
    if (!config.apiKey || !config.baseUrl) {
      return res.status(400).json({ error: '请先配置AI服务' });
    }
    
    const { text, from, to } = req.body;
    
    // 根据目标语言设置提示
    const langNames = {
      'ja': '日语',
      'en': '英语',
      'ko': '韩语',
      'fr': '法语',
      'de': '德语',
      'es': '西班牙语',
      'it': '意大利语'
    };
    
    const result = await callAI(config, '/v1/chat/completions', {
      model: config.model,
      messages: [
        {
          role: 'user',
          content: `把"${text}"翻译成${langNames[to]}，回答格式：翻译|罗马音/拼音。例如：家|ie 或 house|haus。只回答翻译结果，不要其他内容。`
        }
      ],
      max_tokens: 100
    });
    
    const response = result.choices[0].message.content.trim();
    const parts = response.split('|');
    
    res.json({
      translation: parts[0]?.trim() || text,
      romanization: parts[1]?.trim() || ''
    });
    
  } catch (error) {
    console.error('翻译失败:', error);
    res.status(500).json({ error: error.message });
  }
});

// 语音合成（使用Web Speech API，这里返回空让前端处理）
app.post('/api/speak', async (req, res) => {
  const { text, lang } = req.body;
  // 这里可以集成第三方TTS服务
  // 目前让前端使用Web Speech API
  res.json({ useWebSpeech: true, text, lang });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 启动服务
app.listen(PORT, () => {
  console.log(`一拍就知道服务已启动: http://localhost:${PORT}`);
});