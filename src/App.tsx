import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Languages, 
  ArrowRightLeft, 
  Copy, 
  Mic, 
  MicOff, 
  Volume2, 
  Check, 
  History,
  RotateCcw,
  Sparkles,
  Search
} from 'lucide-react';
import { translateText } from './services/geminiService';
import { LANGUAGES, Language } from './constants';
import { LanguageSelector } from './components/LanguageSelector';
import { ThemeToggle } from './components/ThemeToggle';

export default function App() {
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');
  const [detectedLang, setDetectedLang] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [copied, setCopied] = useState(false);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputText.trim()) {
        handleTranslate();
      } else {
        setTranslatedText('');
        setDetectedLang('');
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [inputText, targetLang]);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setIsTranslating(true);
    try {
      const selectedSource = LANGUAGES.find(l => l.code === sourceLang)?.name || 'Auto-detect';
      const selectedTarget = LANGUAGES.find(l => l.code === targetLang)?.name || 'Spanish';
      
      const result = await translateText(inputText, selectedTarget, selectedSource);
      setTranslatedText(result.translatedText);
      setDetectedLang(result.detectedLanguage);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSwap = () => {
    if (sourceLang === 'auto') return;
    const tempSource = sourceLang;
    const tempTarget = targetLang;
    const tempInputText = inputText;
    const tempTranslatedText = translatedText;
    
    setSourceLang(tempTarget);
    setTargetLang(tempSource);
    setInputText(tempTranslatedText);
    setTranslatedText(tempInputText);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleRecording = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = sourceLang === 'auto' ? 'en-US' : sourceLang;

    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputText(prev => prev + ' ' + transcript);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const speakText = (text: string, langCode: string) => {
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode === 'auto' ? 'en-US' : langCode;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Background decoration */}
      <div className="theme-gradient-overlay"></div>
      <div className="ambient-glow-blue top-[-10%] left-[-10%]"></div>
      <div className="ambient-glow-purple bottom-[-10%] right-[-10%]"></div>

      {/* Header */}
      <header className="w-full max-w-4xl flex justify-between items-center mb-8 z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-400 to-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Languages className="text-white" size={20} />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">LingoGem</h1>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <span className="text-blue-400 hidden sm:flex items-center gap-1.5 bg-blue-400/10 px-3 py-1 rounded-full border border-blue-400/20">
            <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>
            Gemini Flash
          </span>
          <ThemeToggle isDark={isDark} toggle={() => setIsDark(!isDark)} />
        </div>
      </header>

      {/* Main Translator Card */}
      <main className="w-full max-w-4xl theme-glass rounded-[32px] overflow-hidden z-10 flex flex-col">
        {/* Language Selection Bar */}
        <div className="flex flex-col sm:flex-row border-b border-white/10">
          {/* Source Select */}
          <div className="flex-1 flex items-center justify-between p-4 px-6 border-r border-white/10">
            <select 
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="bg-transparent text-blue-400 text-sm font-semibold outline-none cursor-pointer hover:text-blue-300 transition-colors"
            >
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                  {lang.name}
                </option>
              ))}
            </select>
            <span className="text-white/30 text-[10px] font-mono uppercase tracking-[0.2em] hidden xs:block">Input</span>
          </div>

          {/* Swap Button */}
          <div className="flex items-center justify-center px-4 bg-white/5 py-2 sm:py-0">
            <motion.button 
              whileHover={{ rotate: 180 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleSwap}
              disabled={sourceLang === 'auto'}
              className="p-2 hover:bg-white/10 rounded-full text-white/60 transition-colors disabled:opacity-20"
            >
              <ArrowRightLeft size={18} />
            </motion.button>
          </div>

          {/* Target Select */}
          <div className="flex-1 flex items-center justify-between p-4 px-6">
            <select 
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="bg-transparent text-white text-sm font-semibold outline-none cursor-pointer hover:text-white/80 transition-colors"
            >
              {LANGUAGES.filter(l => l.code !== 'auto').map(lang => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                  {lang.name}
                </option>
              ))}
            </select>
            <span className="text-white/30 text-[10px] font-mono uppercase tracking-[0.2em] hidden xs:block">Output</span>
          </div>
        </div>

        {/* Text Areas */}
        <div className="flex flex-col md:flex-row md:min-h-[380px]">
          {/* Input Panel */}
          <div className="flex-1 p-6 flex flex-col border-b md:border-b-0 md:border-r border-white/10 relative">
            <textarea 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-white text-xl md:text-2xl resize-none placeholder:text-white/20 min-h-[160px] md:min-h-0 font-medium leading-relaxed"
              placeholder="Enter text to translate..."
            />
            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleRecording}
                  className={`p-2.5 rounded-xl border border-white/10 transition-all ${isRecording ? 'bg-red-500/20 border-red-500/50 text-red-500' : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'}`}
                >
                  {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
                </motion.button>
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  onClick={() => speakText(inputText, sourceLang)}
                  disabled={!inputText}
                  className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white transition-all disabled:opacity-20"
                >
                  <Volume2 size={18} />
                </motion.button>
                {sourceLang === 'auto' && detectedLang && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-[10px] text-blue-400 font-bold ml-2 px-2.5 py-1 bg-blue-400/10 rounded-full border border-blue-400/20 uppercase tracking-wider"
                  >
                    {detectedLang}
                  </motion.span>
                )}
              </div>
              <span className="text-[10px] text-white/30 font-mono tracking-wider tabular-nums uppercase">
                {inputText.length} / 5000
              </span>
            </div>
          </div>

          {/* Output Panel */}
          <div className="flex-1 p-6 flex flex-col bg-white/[0.02] relative">
            <div className={`flex-1 text-white text-xl md:text-2xl leading-relaxed font-medium transition-opacity duration-300 ${isTranslating ? 'opacity-40' : 'opacity-100'}`}>
              {translatedText || (
                <span className="text-white/10 italic font-light">Translation output...</span>
              )}
            </div>
            
            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  onClick={copyToClipboard}
                  disabled={!translatedText}
                  className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white transition-all disabled:opacity-20 relative group"
                >
                  {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} />}
                  <AnimatePresence>
                    {copied && (
                      <motion.span 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute -top-10 left-1/2 -translate-x-1/2 text-[10px] bg-white text-black px-2 py-1 rounded font-bold"
                      >
                        COPIED
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  onClick={() => speakText(translatedText, targetLang)}
                  disabled={!translatedText}
                  className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white transition-all disabled:opacity-20"
                >
                  <Volume2 size={18} />
                </motion.button>
              </div>

              {isTranslating ? (
                <div className="flex items-center gap-2 text-blue-400 text-[10px] font-bold uppercase tracking-widest">
                  <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                  Processing
                </div>
              ) : (
                <button 
                  onClick={handleTranslate}
                  disabled={!inputText.trim()}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/25 transition-all uppercase tracking-widest disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Translate
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 z-10 flex flex-col items-center gap-3 shrink-0">
        <div className="flex flex-col items-center gap-1">
          <p className="text-white/40 text-[10px] flex items-center gap-2 uppercase tracking-[0.2em] font-medium">
            Powered by <span className="text-white/70 font-bold">gemini-3-flash</span>
          </p>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 backdrop-blur-sm shadow-[0_0_15px_rgba(59,130,246,0.1)]"
          >
            <p className="text-blue-400 text-[10px] uppercase tracking-[0.25em] font-black">
              Developed by Mohd Adil
            </p>
          </motion.div>
        </div>
        <div className="flex gap-4 opacity-10">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-white"></div>
          ))}
        </div>
      </footer>
    </div>
  );
}
