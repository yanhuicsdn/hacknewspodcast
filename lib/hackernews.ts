import axios from 'axios';
import { HNStory } from './types';

const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';

/**
 * 获取 HackerNews 热门故事 ID 列表
 */
export async function getTopStoryIds(limit: number = 10): Promise<number[]> {
  const response = await axios.get(`${HN_API_BASE}/topstories.json`);
  return response.data.slice(0, limit);
}

/**
 * 获取单个故事详情
 */
export async function getStory(id: number): Promise<HNStory | null> {
  try {
    const response = await axios.get(`${HN_API_BASE}/item/${id}.json`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch story ${id}:`, error);
    return null;
  }
}

/**
 * 获取多个热门故事
 */
export async function getTopStories(limit: number = 5): Promise<HNStory[]> {
  const ids = await getTopStoryIds(limit);
  const stories = await Promise.all(ids.map(id => getStory(id)));
  return stories.filter((story): story is HNStory => story !== null);
}

/**
 * 格式化故事为文本摘要
 */
export function formatStoryForPrompt(story: HNStory): string {
  return `标题: ${story.title}
作者: ${story.by}
评分: ${story.score}
${story.url ? `链接: ${story.url}` : ''}
${story.text ? `内容: ${story.text.substring(0, 200)}...` : ''}`;
}
