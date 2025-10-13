'use client';

import { useState, useEffect } from 'react';
import { Loader2, Sparkles, Radio, Download } from 'lucide-react';
import { Podcast, HNStory } from '@/lib/types';

const API_KEY_STORAGE_KEY = 'hackernews_podcast_api_key';

export default function PodcastGenerator() {
  const [apiKey, setApiKey] = useState('');
  const [storyLimit, setStoryLimit] = useState(5);
  const [loadingStories, setLoadingStories] = useState(false);
  const [loadingDialogue, setLoadingDialogue] = useState(false);
  const [loadingPodcast, setLoadingPodcast] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [podcast, setPodcast] = useState<Podcast | null>(null);
  const [error, setError] = useState('');
  const [stories, setStories] = useState<HNStory[]>([]);
  const [dialogue, setDialogue] = useState('');
  const [showDialogue, setShowDialogue] = useState(false);

  // 从 localStorage 加载 API Key
  useEffect(() => {
    const savedApiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
  }, []);

  // 保存 API Key 到 localStorage
  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    if (value.trim()) {
      localStorage.setItem(API_KEY_STORAGE_KEY, value.trim());
    } else {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
  };

  const handleGenerateDialogue = async () => {
    if (!apiKey.trim()) {
      setError('请输入硅基流动 API Key');
      return;
    }

    if (stories.length === 0) {
      setError('请先预览资讯');
      return;
    }

    setLoadingDialogue(true);
    setError('');
    // 生成新对话时才清除旧内容
    setDialogue('');
    setShowDialogue(false);

    try {
      const response = await fetch('/api/generate-dialogue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          stories,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || '生成对话失败');
      }

      setDialogue(data.dialogue);
      setShowDialogue(true);
    } catch (err) {
      setError('❌ 生成对话失败: ' + (err instanceof Error ? err.message : '未知错误'));
    } finally {
      setLoadingDialogue(false);
    }
  };

  const handleGenerate = async () => {
    if (!apiKey.trim()) {
      setError('请输入硅基流动 API Key');
      return;
    }

    setLoadingPodcast(true);
    setError('');
    setPodcast(null);
    // 不清除对话文案，保持显示
    // setShowDialogue(false);
    // setDialogue(''); // 保留对话内容

    try {
      const response = await fetch('/api/generate-podcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          storyLimit,
          // 如果已有对话和资讯，传递给 API
          dialogue: dialogue || undefined,
          stories: stories.length > 0 ? stories : undefined,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || '生成失败');
      }

      setPodcast(data.podcast);
      setStories(data.podcast.stories);
      // 更新对话内容为完整播客的对话
      setDialogue(data.podcast.dialogue);
      setShowDialogue(true);
    } catch (err) {
      setError('❌ 生成播客失败: ' + (err instanceof Error ? err.message : '未知错误'));
    } finally {
      setLoadingPodcast(false);
    }
  };

  const handleGenerateAudio = async () => {
    if (!apiKey.trim()) {
      setError('请输入硅基流动 API Key');
      return;
    }

    if (!dialogue || dialogue.trim().length === 0) {
      setError('请先生成对话文案');
      return;
    }

    setLoadingAudio(true);
    setError('');

    try {
      console.log('Sending request to /api/generate-audio');
      console.log('API Key:', apiKey ? 'provided' : 'missing');
      console.log('Dialogue length:', dialogue?.length || 0);
      
      const response = await fetch('/api/generate-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          dialogue,
        }),
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (!data.success) {
        const errorMsg = data.details ? `${data.error}\n详情: ${data.details}` : data.error;
        throw new Error(errorMsg || '生成音频失败');
      }

      // 创建或更新播客对象
      const newPodcast: Podcast = {
        id: Date.now().toString(),
        title: `HackerNews 播客 - ${new Date().toLocaleDateString('zh-CN')}`,
        dialogue,
        audioUrl: data.audioUrl,
        stories,
        createdAt: new Date().toISOString(),
        status: 'ready'
      };

      setPodcast(newPodcast);
    } catch (err) {
      console.error('Error in handleGenerateAudio:', err);
      setError('❌ 生成音频失败: ' + (err instanceof Error ? err.message : '未知错误'));
    } finally {
      setLoadingAudio(false);
    }
  };

  const handleFetchStories = async () => {
    setLoadingStories(true);
    setError('');

    try {
      const response = await fetch(`/api/stories?limit=${storyLimit}`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || '获取资讯失败');
      }

      setStories(data.stories);
    } catch (err) {
      setError('❌ 获取资讯失败: ' + (err instanceof Error ? err.message : '未知错误'));
    } finally {
      setLoadingStories(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Radio className="w-12 h-12 text-orange-500" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-600 to-blue-600 bg-clip-text text-transparent">
              HackerNews 播客生成器
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
            自动抓取最新科技资讯，AI 整合生成简短播客对谈（300字以内）
          </p>
          <div className="max-w-2xl mx-auto bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <p className="text-sm text-blue-800 dark:text-blue-300">
              💡 <strong>使用流程：</strong> 
              ① 预览资讯 → ② 生成对话文案 → ③ 生成音频 
              <span className="text-blue-600 dark:text-blue-400">（或直接点击"生成完整播客"一键完成）</span>
            </p>
          </div>
        </div>

        {/* Configuration Panel */}
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                硅基流动 API Key
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => handleApiKeyChange(e.target.value)}
                  placeholder="请输入您的 API Key"
                  className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
                {apiKey && (
                  <button
                    onClick={() => handleApiKeyChange('')}
                    className="px-4 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
                    title="清除 API Key"
                  >
                    🗑️
                  </button>
                )}
              </div>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                在{' '}
                <a
                  href="https://cloud.siliconflow.cn/account/ak"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-orange-500 hover:underline"
                >
                  硅基流动控制台
                </a>{' '}
                获取 API Key · 已自动保存到本地浏览器
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                资讯数量：{storyLimit} 条
              </label>
              <input
                type="range"
                min="3"
                max="10"
                value={storyLimit}
                onChange={(e) => setStoryLimit(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleFetchStories}
                disabled={loadingStories || loadingDialogue || loadingPodcast || loadingAudio}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loadingStories ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    加载中...
                  </>
                ) : (
                  <>
                    📰 预览资讯
                  </>
                )}
              </button>

              <button
                onClick={handleGenerateDialogue}
                disabled={loadingStories || loadingDialogue || loadingPodcast || loadingAudio || !apiKey.trim() || stories.length === 0}
                className="flex-1 bg-purple-500 hover:bg-purple-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loadingDialogue ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    💬 生成对话文案
                  </>
                )}
              </button>

              <button
                onClick={handleGenerate}
                disabled={loadingStories || loadingDialogue || loadingPodcast || loadingAudio || !apiKey.trim()}
                className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loadingPodcast ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    🎙️ 生成完整播客
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 text-2xl">⚠️</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-red-800 dark:text-red-300 mb-1">错误信息</h3>
                  <p className="text-red-700 dark:text-red-400 whitespace-pre-wrap break-words">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dialogue Preview */}
        {showDialogue && dialogue && (
          <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white flex items-center gap-2">
              💬 整合播客对话文案（300字以内）
            </h2>
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 rounded-lg p-6">
              <div className="space-y-4 text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                {dialogue}
              </div>
            </div>
            <div className="mt-6 flex justify-center gap-4">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(dialogue);
                  alert('对话文案已复制到剪贴板！');
                }}
                className="px-6 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                📋 复制文案
              </button>
              <button
                onClick={handleGenerateAudio}
                disabled={loadingAudio || loadingPodcast || !apiKey.trim() || !dialogue || dialogue.trim().length === 0}
                className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                title={!dialogue || dialogue.trim().length === 0 ? '请先生成对话文案' : '基于当前文案生成音频'}
              >
                {loadingAudio ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    🎵 生成音频
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Stories Preview */}
        {stories.length > 0 && (
          <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">
              📰 今日热门资讯
            </h2>
            <div className="space-y-4">
              {stories.map((story, index) => (
                <div
                  key={story.id}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-orange-300 dark:hover:border-orange-600 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-8 h-8 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
                        {story.title}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <span>👤 {story.by}</span>
                        <span>⭐ {story.score} 分</span>
                        {story.descendants && (
                          <span>💬 {story.descendants} 评论</span>
                        )}
                      </div>
                      {story.url && (
                        <a
                          href={story.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-orange-500 hover:underline mt-2 inline-block"
                        >
                          查看原文 →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Podcast Result */}
        {podcast && (
          <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                🎙️ {podcast.title}
              </h2>
              {podcast.audioUrl && (
                <a
                  href={podcast.audioUrl}
                  download
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  下载
                </a>
              )}
            </div>

            {/* Audio Error Warning */}
            {podcast.audioError && (
              <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 text-2xl">⚠️</div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-1">音频生成失败</h3>
                    <p className="text-yellow-700 dark:text-yellow-400 text-sm">
                      {podcast.audioError}
                    </p>
                    <p className="text-yellow-600 dark:text-yellow-500 text-sm mt-2">
                      对话文案已生成，您可以复制使用或稍后重试音频生成。
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Audio Player */}
            {podcast.audioUrl && (
              <div className="mb-8">
                <audio
                  controls
                  className="w-full"
                  src={podcast.audioUrl}
                >
                  您的浏览器不支持音频播放
                </audio>
              </div>
            )}

            {/* Dialogue Content */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
                对谈内容
              </h3>
              <div className="space-y-4 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {podcast.dialogue}
              </div>
            </div>

            <div className="mt-6 text-sm text-gray-500 dark:text-gray-400 text-center">
              生成时间：{new Date(podcast.createdAt).toLocaleString('zh-CN')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
