import axios from 'axios';
import { SiliconFlowChatResponse, HNStory } from './types';
import { formatStoryForPrompt } from './hackernews';

const SILICONFLOW_API_BASE = 'https://api.siliconflow.cn/v1';

/**
 * 使用 Qwen3-8B 生成播客对谈内容
 */
export async function generatePodcastDialogue(
  stories: HNStory[],
  apiKey: string
): Promise<string> {
  const storiesText = stories.map((story, index) => 
    `${index + 1}. ${formatStoryForPrompt(story)}`
  ).join('\n\n');

  const prompt = `你是一个专业的播客制作人。请根据以下 HackerNews 热门资讯，创作一段简短精炼的双人播客对谈内容。

要求：
1. 使用 [S1] 和 [S2] 标记两位主持人的对话
2. S1 是一位技术专家，语气专业但不失幽默
3. S2 是一位好奇的提问者，善于提出有趣的问题
4. 将所有资讯整合成一个连贯的话题讨论，提炼核心趋势和亮点
5. 对话要自然流畅、通俗易懂，不要逐条罗列新闻
6. **总长度严格控制在 300 字以内**

HackerNews 资讯：
${storiesText}

请生成简短的播客对谈内容（300字以内）：`;

  try {
    const response = await axios.post<SiliconFlowChatResponse>(
      `${SILICONFLOW_API_BASE}/chat/completions`,
      {
        model: 'deepseek-ai/DeepSeek-V3',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 512,
        temperature: 0.7,
        top_p: 0.9
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Failed to generate podcast dialogue:', error);
    
    // 提取详细的错误信息
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.error?.message 
        || error.response?.statusText 
        || error.message;
      const statusCode = error.response?.status;
      
      throw new Error(`AI 对话生成失败 (${statusCode || 'Network Error'}): ${errorMessage}`);
    }
    
    throw new Error('AI 对话生成失败: 未知错误');
  }
}

/**
 * 使用 MOSS-TTSD 生成播客音频
 * 返回 Base64 Data URL（适用于 Vercel 只读文件系统）
 */
export async function generatePodcastAudio(
  dialogue: string,
  apiKey: string
): Promise<string> {
  try {
    console.log('Calling SiliconFlow TTS API via fetch...');
    const requestData = {
      model: 'fnlp/MOSS-TTSD-v0.5',
      input: dialogue,
      voice: 'fnlp/MOSS-TTSD-v0.5:alex', // 使用默认音色
      response_format: 'mp3',
      stream: false,
      speed: 1,
      gain: 0,
      max_tokens: 4096,
    };
    
    const response = await fetch(`${SILICONFLOW_API_BASE}/audio/speech`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('SiliconFlow API error:', errorText);
      throw new Error(`TTS 音频合成失败 (${response.status}): ${errorText}`);
    }

    const audioBuffer = await response.arrayBuffer();
    console.log(`Audio generated successfully, size: ${audioBuffer.byteLength} bytes`);
    
    // 将音频转换为 Base64 Data URL
    const base64Audio = Buffer.from(audioBuffer).toString('base64');
    const audioDataUrl = `data:audio/mpeg;base64,${base64Audio}`;
    
    return audioDataUrl;
  } catch (error) {
    console.error('Failed to generate podcast audio:', error);
    
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error('TTS 音频合成失败: 未知错误');
  }
}
