'use client';

import { useState, useEffect } from 'react';
import { Loader2, Sparkles, Radio, Download } from 'lucide-react';
import { Podcast, HNStory } from '@/lib/types';

const API_KEY_STORAGE_KEY = 'hackernews_podcast_api_key';

export default function PodcastGenerator() {
  const [apiKey, setApiKey] = useState('');
  const [storyLimit, setStoryLimit] = useState(5);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState('');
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

  // 一键生成播客（顺序执行所有步骤）
  const handleGenerateAll = async () => {
    if (!apiKey.trim()) {
      setError('请输入硅基流动 API Key');
      return;
    }

    setLoading(true);
    setError('');
    setPodcast(null);
    setDialogue('');
    setShowDialogue(false);

    try {
      // 步骤 1: 获取资讯
      setCurrentStep('📰 正在获取 HackerNews 资讯...');
      const storiesResponse = await fetch(`/api/stories?limit=${storyLimit}`);
      const storiesData = await storiesResponse.json();

      if (!storiesData.success) {
        throw new Error(storiesData.error || '获取资讯失败');
      }

      setStories(storiesData.stories);
      console.log(`✅ 获取到 ${storiesData.stories.length} 条资讯`);

      // 步骤 2: 生成对话文案
      setCurrentStep('💬 正在生成播客对话文案...');
      const dialogueResponse = await fetch('/api/generate-dialogue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          stories: storiesData.stories,
        }),
      });

      const dialogueData = await dialogueResponse.json();

      if (!dialogueData.success) {
        throw new Error(dialogueData.error || '生成对话失败');
      }

      setDialogue(dialogueData.dialogue);
      setShowDialogue(true);
      console.log(`✅ 对话文案已生成，长度: ${dialogueData.dialogue.length} 字`);

      // 步骤 3: 生成音频
      setCurrentStep('🎵 正在生成播客音频...');
      const audioResponse = await fetch('/api/generate-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          dialogue: dialogueData.dialogue,
        }),
      });

      const audioData = await audioResponse.json();

      if (!audioData.success) {
        const errorMsg = audioData.details ? `${audioData.error}\n详情: ${audioData.details}` : audioData.error;
        throw new Error(errorMsg || '生成音频失败');
      }

      // 创建播客对象
      const newPodcast: Podcast = {
        id: Date.now().toString(),
        title: `HackerNews 播客 - ${new Date().toLocaleDateString('zh-CN')}`,
        dialogue: dialogueData.dialogue,
        audioUrl: audioData.audioUrl,
        stories: storiesData.stories,
        createdAt: new Date().toISOString(),
        status: 'ready'
      };

      setPodcast(newPodcast);
      setCurrentStep('✅ 播客生成完成！');
      console.log('✅ 播客音频已生成');

    } catch (err) {
      console.error('Error in handleGenerateAll:', err);
      setError('❌ ' + (err instanceof Error ? err.message : '未知错误'));
      setCurrentStep('');
    } finally {
      setLoading(false);
      setTimeout(() => setCurrentStep(''), 2000);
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
              💡 <strong>使用说明：</strong> 
              点击"一键生成播客"按钮，系统将自动完成：获取资讯 → 生成文案 → 合成音频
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

            <button
              onClick={handleGenerateAll}
              disabled={loading || !apiKey.trim()}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-4 px-8 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span className="text-lg">{currentStep || '生成中...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  <span className="text-lg">🎙️ 一键生成播客</span>
                </>
              )}
            </button>

            {currentStep && !loading && (
              <div className="mt-4 text-center text-green-600 dark:text-green-400 font-medium">
                {currentStep}
              </div>
            )}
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

        {/* Podcast Result - Audio Player (显示在最上面) */}
        {podcast && podcast.audioUrl && (
          <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                🎙️ {podcast.title}
              </h2>
              <button
                onClick={() => {
                  if (!podcast.audioUrl) return;
                  // 将 Base64 Data URL 转换为可下载的文件
                  const link = document.createElement('a');
                  link.href = podcast.audioUrl;
                  link.download = `hackernews-podcast-${Date.now()}.mp3`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                下载音频
              </button>
            </div>

            {/* Audio Player */}
            <div className="bg-gradient-to-br from-orange-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 rounded-lg p-6">
              <audio
                controls
                className="w-full"
                src={podcast.audioUrl}
              >
                您的浏览器不支持音频播放
              </audio>
            </div>

            <div className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center">
              生成时间：{new Date(podcast.createdAt).toLocaleString('zh-CN')}
            </div>
          </div>
        )}

        {/* Audio Error Warning */}
        {podcast && podcast.audioError && !podcast.audioUrl && (
          <div className="max-w-4xl mx-auto mb-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 rounded-lg">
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
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(dialogue);
                  alert('对话文案已复制到剪贴板！');
                }}
                className="px-6 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                📋 复制文案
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

      </div>
    </div>
  );
}
