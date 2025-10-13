import { NextResponse } from 'next/server';
import { getTopStories } from '@/lib/hackernews';
import { generatePodcastDialogue, generatePodcastAudio } from '@/lib/siliconflow';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(request: Request) {
  try {
    console.log('=== Generate Podcast API Called ===');
    const { apiKey, storyLimit = 5, dialogue: providedDialogue, stories: providedStories } = await request.json();
    console.log(`Request params: storyLimit=${storyLimit}, apiKey=${apiKey ? 'provided' : 'missing'}, dialogue=${providedDialogue ? 'provided' : 'missing'}, stories=${providedStories ? 'provided' : 'missing'}`);

    if (!apiKey) {
      console.error('Error: API Key not provided');
      return NextResponse.json(
        { success: false, error: '请提供 API Key' },
        { status: 400 }
      );
    }

    let stories = providedStories;
    let dialogue = providedDialogue;

    // 1. 如果没有提供资讯，则获取 HackerNews 资讯
    if (!stories || stories.length === 0) {
      console.log('Step 1: Fetching HackerNews stories...');
      stories = await getTopStories(storyLimit);
      
      if (stories.length === 0) {
        console.error('Error: No stories fetched');
        return NextResponse.json(
          { success: false, error: '未能获取到资讯' },
          { status: 500 }
        );
      }
      console.log(`Step 1: Got ${stories.length} stories`);
    } else {
      console.log(`Step 1: Using provided stories (${stories.length} items)`);
    }

    // 2. 如果没有提供对话，则生成播客对谈内容
    if (!dialogue) {
      console.log('Step 2: Generating dialogue...');
      dialogue = await generatePodcastDialogue(stories, apiKey);
      console.log(`Step 2: Dialogue generated, length: ${dialogue.length} chars`);
    } else {
      console.log(`Step 2: Using provided dialogue (${dialogue.length} chars)`);
    }

    // 3. 生成播客音频
    let audioUrl = null;
    let audioError = null;
    
    try {
      console.log('Step 3: Generating audio...');
      const audioBuffer = await generatePodcastAudio(dialogue, apiKey);
      console.log(`Step 3: Audio generated, size: ${audioBuffer.length} bytes`);

      // 4. 保存音频文件
      console.log('Step 4: Saving audio file...');
      const timestamp = Date.now();
      const filename = `podcast-${timestamp}.mp3`;
      const publicDir = join(process.cwd(), 'public', 'podcasts');
      
      try {
        await mkdir(publicDir, { recursive: true });
      } catch (error) {
        // 目录可能已存在，忽略错误
      }

      const filepath = join(publicDir, filename);
      await writeFile(filepath, audioBuffer);
      console.log(`Step 4: Audio saved to ${filepath}`);
      
      audioUrl = `/podcasts/${filename}`;
    } catch (error) {
      console.error('Audio generation failed, but dialogue is available:', error);
      audioError = error instanceof Error ? error.message : 'TTS 音频生成失败';
    }

    // 5. 返回结果（即使音频生成失败，也返回对话内容）
    return NextResponse.json({
      success: true,
      podcast: {
        id: Date.now().toString(),
        title: `HackerNews 播客 - ${new Date().toLocaleDateString('zh-CN')}`,
        dialogue,
        audioUrl,
        audioError,
        stories,
        createdAt: new Date().toISOString(),
        status: audioUrl ? 'ready' : 'dialogue_only'
      }
    });
  } catch (error) {
    console.error('=== Error generating podcast ===');
    console.error('Error object:', error);
    
    // 提取详细错误信息
    let errorMessage = '生成播客失败';
    if (error instanceof Error) {
      errorMessage = error.message;
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage,
        details: error instanceof Error ? error.stack : String(error)
      },
      { status: 500 }
    );
  }
}
