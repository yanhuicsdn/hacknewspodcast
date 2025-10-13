// HackerNews 故事类型
export interface HNStory {
  id: number;
  title: string;
  url?: string;
  text?: string;
  by: string;
  time: number;
  score: number;
  descendants?: number;
}

// 播客内容类型
export interface PodcastContent {
  title: string;
  dialogue: string;
  stories: HNStory[];
  generatedAt: string;
}

// 播客类型
export interface Podcast {
  id: string;
  title: string;
  dialogue: string;
  audioUrl?: string | null;
  audioError?: string | null;
  stories: HNStory[];
  createdAt: string;
  status: 'generating' | 'ready' | 'error' | 'dialogue_only';
  error?: string;
}

// 硅基流动 API 响应类型
export interface SiliconFlowChatResponse {
  id: string;
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  created: number;
  model: string;
  object: string;
}
