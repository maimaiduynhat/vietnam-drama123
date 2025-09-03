import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import StoryForm from './components/StoryForm';
import StoryOutput from './components/StoryOutput';
import DetailedLoader from './components/DetailedLoader';
import SavedStories from './components/SavedStories';
import ApiKeyManager from './components/ApiKeyManager';
import { StoryOptions, ParsedStoryOutput, DramaLevel, EndingType, StoryLength } from './types';
import { generateStory } from './services/geminiService';
import { SparklesIcon } from './components/icons';

const STORAGE_KEY = 'vietnamese_drama_stories';

const App: React.FC = () => {
  const [options, setOptions] = useState<StoryOptions>({
    theme: 'Mẹ chồng và con dâu xung đột vì chuyện con cái.',
    dramaLevel: DramaLevel.Medium,
    ending: EndingType.Happy,
    length: StoryLength.Short,
  });
  const [storyOutput, setStoryOutput] = useState<ParsedStoryOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [savedStories, setSavedStories] = useState<ParsedStoryOutput[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('theme')) {
      return localStorage.getItem('theme') as 'light' | 'dark';
    }
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    try {
      const storedStories = localStorage.getItem(STORAGE_KEY);
      if (storedStories) {
        setSavedStories(JSON.parse(storedStories));
      }
    } catch (error) {
      console.error("Failed to load stories from local storage:", error);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const handleGenerateStory = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setStoryOutput(null);

    try {
      const result = await generateStory(options);
      setStoryOutput(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [options]);

  const handleSaveStory = useCallback(() => {
    if (!storyOutput || savedStories.some(s => s.title === storyOutput.title)) {
      return;
    }
    const newSavedStories = [...savedStories, storyOutput];
    setSavedStories(newSavedStories);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSavedStories));
  }, [storyOutput, savedStories]);

  const handleDeleteStory = useCallback((titleToDelete: string) => {
    const newSavedStories = savedStories.filter(s => s.title !== titleToDelete);
    setSavedStories(newSavedStories);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSavedStories));
    if (storyOutput?.title === titleToDelete) {
      setStoryOutput(null);
    }
  }, [savedStories, storyOutput]);

  const handleSelectStory = useCallback((story: ParsedStoryOutput) => {
    setStoryOutput(story);
    setIsLoading(false);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  
  const handleImageGenerated = useCallback((imageBase64: string) => {
    if (storyOutput) {
      const updatedStory = { ...storyOutput, posterImage: imageBase64 };
      setStoryOutput(updatedStory);

      const storyIndex = savedStories.findIndex(s => s.title === storyOutput.title);
      if (storyIndex > -1) {
        const newSavedStories = [...savedStories];
        newSavedStories[storyIndex] = updatedStory;
        setSavedStories(newSavedStories);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newSavedStories));
      }
    }
  }, [storyOutput, savedStories]);


  const renderRightPanel = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <DetailedLoader storyLength={options.length} />
        </div>
      );
    }
    if (error) {
      return (
        <div className="flex items-center justify-center h-full p-4">
            <div className="w-full max-w-2xl bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg dark:bg-red-900/30 dark:border-red-700 dark:text-red-300" role="alert">
              <strong className="font-bold">Đã xảy ra lỗi: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
        </div>
      );
    }
    if (storyOutput) {
      const isStorySaved = savedStories.some(s => s.title === storyOutput.title);
      return <StoryOutput data={storyOutput} options={options} onSaveStory={handleSaveStory} isStorySaved={isStorySaved} onImageGenerated={handleImageGenerated} />;
    }
    return (
        <div className="flex flex-col items-center justify-center h-full text-center bg-slate-100/60 dark:bg-gray-900/60 rounded-xl border border-dashed border-slate-300 dark:border-gray-800 p-8 transition-colors duration-300">
            <SparklesIcon className="h-16 w-16 text-purple-400 dark:text-purple-500 mb-4" />
            <h2 className="text-2xl font-bold text-slate-700 dark:text-gray-200">Chào mừng đến với Sáng Tạo Drama Việt</h2>
            <p className="mt-2 text-slate-500 dark:text-gray-400 max-w-md">
                Điền vào biểu mẫu bên trái để bắt đầu tạo ra những câu chuyện gia đình đầy kịch tính và cảm xúc. Kịch bản của bạn sẽ xuất hiện tại đây.
            </p>
        </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 dark:bg-gray-950 dark:text-gray-200 transition-colors duration-300">
      <Header theme={theme} toggleTheme={toggleTheme} />
      <main className="flex-grow w-full container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 lg:gap-8">
            <div className="lg:col-span-2 lg:sticky lg:top-8 self-start">
                 <StoryForm
                    options={options}
                    setOptions={setOptions}
                    onSubmit={handleGenerateStory}
                    isLoading={isLoading}
                />
                <ApiKeyManager />
                <SavedStories
                  stories={savedStories}
                  onSelect={handleSelectStory}
                  onDelete={handleDeleteStory}
                />
            </div>
            <div className="lg:col-span-3 mt-8 lg:mt-0 min-h-[60vh] lg:min-h-0 flex flex-col">
                {renderRightPanel()}
            </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;