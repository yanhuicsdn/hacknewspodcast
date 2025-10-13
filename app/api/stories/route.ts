import { NextResponse } from 'next/server';
import { getTopStories } from '@/lib/hackernews';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '5', 10);

    const stories = await getTopStories(limit);

    return NextResponse.json({
      success: true,
      stories
    });
  } catch (error) {
    console.error('Error fetching stories:', error);
    return NextResponse.json(
      { success: false, error: '获取资讯失败' },
      { status: 500 }
    );
  }
}
