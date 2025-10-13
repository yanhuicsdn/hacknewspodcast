import { NextResponse } from 'next/server';
import { generatePodcastDialogue } from '@/lib/siliconflow';
import { HNStory } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { stories, apiKey } = await request.json();

    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: '请提供 API Key' },
        { status: 400 }
      );
    }

    if (!stories || !Array.isArray(stories) || stories.length === 0) {
      return NextResponse.json(
        { success: false, error: '请提供有效的资讯列表' },
        { status: 400 }
      );
    }

    const dialogue = await generatePodcastDialogue(stories as HNStory[], apiKey);

    return NextResponse.json({
      success: true,
      dialogue
    });
  } catch (error) {
    console.error('Error generating dialogue:', error);
    return NextResponse.json(
      { success: false, error: '生成对谈内容失败' },
      { status: 500 }
    );
  }
}
