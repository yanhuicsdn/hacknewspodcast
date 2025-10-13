import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(request: Request) {
  try {
    console.log('=== Generate Audio API Called ===');
    const { dialogue, apiKey } = await request.json();
    console.log(`Request params: dialogue length=${dialogue?.length || 0}, apiKey=${apiKey ? 'provided' : 'missing'}`);

    if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length === 0) {
      console.error('Error: API Key not provided or invalid');
      return NextResponse.json(
        { success: false, error: '请提供有效的 API Key' },
        { status: 400 }
      );
    }

    if (!dialogue || typeof dialogue !== 'string' || dialogue.trim().length === 0) {
      console.error('Error: Dialogue not provided or empty');
      console.error('Dialogue value:', JSON.stringify(dialogue));
      return NextResponse.json(
        { success: false, error: '请提供对谈内容（对话文案不能为空）' },
        { status: 400 }
      );
    }

    // 调用 SiliconFlow API 生成音频
    console.log('Calling SiliconFlow TTS API...');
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
    
    console.log('Request data:', JSON.stringify(requestData, null, 2));
    
    const response = await fetch('https://api.siliconflow.cn/v1/audio/speech', {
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
      console.error('Status:', response.status);
      return NextResponse.json(
        { success: false, error: `TTS API 调用失败 (${response.status})`, details: errorText },
        { status: response.status }
      );
    }

    // 获取音频数据
    console.log('Fetching audio buffer...');
    const audioBuffer = await response.arrayBuffer();
    console.log(`Audio buffer size: ${audioBuffer.byteLength} bytes`);

    // 保存音频文件
    const timestamp = Date.now();
    const filename = `podcast-${timestamp}.mp3`;
    const publicDir = join(process.cwd(), 'public', 'podcasts');
    
    // 确保目录存在
    console.log('Creating directory:', publicDir);
    try {
      await mkdir(publicDir, { recursive: true });
    } catch (error) {
      // 目录可能已存在，忽略错误
      console.log('Directory already exists or created');
    }

    const filepath = join(publicDir, filename);
    console.log('Saving audio to:', filepath);
    await writeFile(filepath, Buffer.from(audioBuffer));
    console.log('Audio saved successfully');

    return NextResponse.json({
      success: true,
      audioUrl: `/podcasts/${filename}`
    });
  } catch (error) {
    console.error('=== Error generating audio ===');
    console.error('Error object:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    return NextResponse.json(
      { 
        success: false, 
        error: '生成音频失败',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
