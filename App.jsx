import React, { useState, useEffect, useRef } from 'react';
import { 
  Settings, Search, Play, Pause, Download, Share2, 
  BookOpen, Mic, Heart, Gift, X, RefreshCw, 
  Palette, Info, Code, User, Loader2, BookA, ChevronRight, Info as InfoIcon,
  BookOpenText, Link as LinkIcon, AlignRight, Type, Bookmark, Hash, Layers
} from 'lucide-react';

const fontLink = document.createElement('link');
fontLink.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap';
fontLink.rel = 'stylesheet';
const quranFontLink = document.createElement('link');
quranFontLink.href = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap';
quranFontLink.rel = 'stylesheet';
document.head.appendChild(fontLink);
document.head.appendChild(quranFontLink);

const toArabicNumeral = (n) => {
  const numerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(n).replace(/[0-9]/g, w => numerals[+w]);
};

const formatTime = (time) => {
  if (!time || isNaN(time)) return "٠٠:٠٠";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${toArabicNumeral(minutes.toString().padStart(2, '0'))}:${toArabicNumeral(seconds.toString().padStart(2, '0'))}`;
};

export default function App() {
  const [activeTab, setActiveTab] = useState('surahs'); 
  const [bottomNav, setBottomNav] = useState('quran');
  const [showSettings, setShowSettings] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [showTajweed, setShowTajweed] = useState(true);
  const narrations = ["حفص عن عاصم", "ورش عن نافع", "قالون عن نافع", "الدوري عن أبي عمرو"];
  const [selectedNarration, setSelectedNarration] = useState(narrations[0]);
  
  const [reciters, setReciters] = useState([]);
  const [surahs, setSurahs] = useState([]);
  const [juzs, setJuzs] = useState([]);
  const [pagesList, setPagesList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReciter, setSelectedReciter] = useState(null);

  const [readingSurah, setReadingSurah] = useState(null);
  const [selectedWord, setSelectedWord] = useState(null);
  const [selectedAyah, setSelectedAyah] = useState(null);

  const [currentSurah, setCurrentSurah] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  const [currentDua, setCurrentDua] = useState('اللهم اجعلنا من عبادك الذين يشفع لهم الرأي الصائب');
  const duas = [
    'اللهم اجعلنا من عبادك الذين يشفع لهم الرأي الصائب',
    'اللهم اغفر لي ذنبي كله، دِقَّه وجِلَّه، وأوله وآخره، وعلانيته وسره',
    'اللهم إني أسألك الهدى والتقى والعفاف والغنى',
    'يا مقلب القلوب ثبت قلبي على دينك',
    'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار'
  ];

  const API_BASE_URL = 'https://api.quranhub.com/v1';

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        const fallbackReciters = [
            { id: 1, name: 'سعد الغامدي', desc: 'حفص عن عاصم - مرتل', letter: 'س', isFav: true, identifier: 'ar.saadalghamidi' },
            { id: 2, name: 'مشاري العفاسي', desc: 'حفص عن عاصم - مرتل', letter: 'م', isFav: false, identifier: 'ar.alafasy' },
            { id: 3, name: 'الحسيني العزازي', desc: 'المصحف المعلم', letter: 'ا', isFav: false, identifier: 'ar.alhusayni' },
            { id: 4, name: 'عبد الباسط عبد الصمد', desc: 'المصحف المجود', letter: 'ع', isFav: true, identifier: 'ar.abdulbasit' },
        ];
        setReciters(fallbackReciters);
        setSelectedReciter(fallbackReciters[0]);

        const generatedJuzs = Array.from({ length: 30 }, (_, i) => ({
          id: i + 1,
          name: `الجزء ${toArabicNumeral(i + 1)}`,
          hizbs: `الحزب ${toArabicNumeral(i * 2 + 1)} - ${toArabicNumeral(i * 2 + 2)}`,
          pagesRange: `الصفحات ${toArabicNumeral(i * 20 + 1)} - ${toArabicNumeral((i + 1) * 20)}`
        }));
        setJuzs(generatedJuzs);

        const generatedPages = Array.from({ length: 604 }, (_, i) => ({
          id: i + 1,
          name: `الصفحة ${toArabicNumeral(i + 1)}`,
          surahPreview: i === 0 ? "سورة الفاتحة" : "سورة البقرة"
        }));
        setPagesList(generatedPages.slice(0, 50));
      } catch (error) {
        console.error('Error fetching data:', error);
      }
      setIsLoading(false);
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchSurahsForReciter = async () => {
      if (!selectedReciter) return;
      try {
        const surahNames = [
            "الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس"
        ];
        const generatedSurahs = surahNames.map((name, index) => {
            const surahNumber = index + 1;
            return {
                id: surahNumber,
                name: name,
                reciter: selectedReciter.name,
                apiUrl: `${API_BASE_URL}/surah/${surahNumber}/${selectedReciter.identifier}`,
                audioUrl: `https://server8.mp3quran.net/s_gmd/${String(surahNumber).padStart(3, '0')}.mp3`
            };
        });
        setSurahs(generatedSurahs);
      } catch (error) {
        console.error("Error setting surahs", error);
      }
    };
    fetchSurahsForReciter();
  }, [selectedReciter]);

  const filteredSurahs = surahs.filter(surah => surah.name.includes(searchQuery));
  const filteredReciters = reciters.filter(reciter => reciter.name.includes(searchQuery));
  const filteredJuzs = juzs.filter(juz => juz.name.includes(searchQuery) || String(juz.id).includes(searchQuery));
  const filteredPages = pagesList.filter(page => page.name.includes(searchQuery) || String(page.id).includes(searchQuery));

  const togglePlay = (surah) => {
    if (currentSurah?.id === surah.id && currentSurah?.reciter === surah.reciter) {
      if (isPlaying) {
        audioRef.current?.pause();
        setIsPlaying(false);
      } else {
        audioRef.current?.play();
        setIsPlaying(true);
      }
    } else {
      setCurrentSurah(surah);
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    if (currentSurah && audioRef.current) {
      audioRef.current.src = currentSurah.audioUrl;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log("تشغيل الصوت محظور:", e));
      }
    }
  }, [currentSurah]);

  const toggleMiniPlayerPlay = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      audioRef.current?.play();
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => setCurrentTime(audioRef.current.currentTime);
  const handleLoadedMetadata = () => setDuration(audioRef.current.duration);
  const handleSeek = (e) => {
    const seekTime = (e.target.value / 100) * duration;
    audioRef.current.currentTime = seekTime;
    setCurrentTime(seekTime);
  };

  const handleNavClick = (navItem) => {
    setBottomNav(navItem);
    if (navItem === 'gift') {
      setShowGiftModal(true);
    } else if (navItem === 'reciters') {
      setActiveTab('reciters');
      setSearchQuery('');
    } else if (navItem === 'quran') {
      setActiveTab('surahs');
      setSearchQuery('');
    }
  };

  const handleReciterSelect = (reciter) => {
    setSelectedReciter(reciter);
    setActiveTab('surahs');
    setSearchQuery('');
    setBottomNav('quran');
  };

  const toggleFavorite = (e, reciterId) => {
    e.stopPropagation();
    setReciters(reciters.map(r => r.id === reciterId ? { ...r, isFav: !r.isFav } : r));
  };

  const openReadingMode = (surah) => {
    setReadingSurah(surah);
    setActiveTab('reading');
    setSelectedWord(null);
    setSelectedAyah(null);
  };

  const mockVerseData = [
    { id: 1, text: "بِسْمِ", root: "س م و", type: "اسم مجرور", tajweed: null },
    { id: 2, text: "اللَّهِ", root: "ا ل هـ", type: "لفظ الجلالة (مضاف إليه)", tajweed: "ترقيق" },
    { id: 3, text: "الرَّحْمَٰنِ", root: "ر ح م", type: "نعت مجرور", tajweed: "إدغام شمسي" },
    { id: 4, text: "الرَّحِيمِ", root: "ر ح م", type: "نعت ثانٍ مجرور", tajweed: "مد عارض للسكون" }
  ];

  const mockAyahDetails = {
    number: 1,
    theme: "الاستعانة بالله والبسملة",
    sajda: { exists: false },
    mutashabihat: [
      { 
        surah: "النمل", 
        ayah: 30, 
        text: "إِنَّهُ مِن سُلَيْمَانَ وَإِنَّهُ بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        phraseText: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
      }
    ],
    tafsir: "ابتدئ قراءتي مستعينا باسم الله، المألوه المعبود بحق، المتصف بالرحمة الواسعة."
  };

  const tafsirBooks = ["التفسير الميسر", "تفسير ابن كثير", "تفسير الطبري", "تفسير القرطبي"];
  const [selectedTafsirBook, setSelectedTafsirBook] = useState(tafsirBooks[0]);

  const getSearchPlaceholder = () => {
    if (activeTab === 'surahs') return "ابحث عن سورة، كلمة، أو جذر لغوي...";
    if (activeTab === 'reciters') return "ابحث عن قارئ...";
    if (activeTab === 'juzs') return "ابحث برقم الجزء...";
    if (activeTab === 'pages') return "انتقل إلى صفحة (١ - ٦٠٤)...";
    return "ابحث...";
  };

  const highlightPhrase = (fullText, phraseToHighlight) => {
    if (!phraseToHighlight) return fullText;
    const parts = fullText.split(phraseToHighlight);
    if (parts.length === 1) return fullText;
    return (
      <>
        {parts[0]}
        <span className="text-[#D1A740] font-bold bg-[#D1A740]/10 rounded px-1">{phraseToHighlight}</span>
        {parts[1]}
      </>
    );
  };

  return (
    <div 
      className="min-h-screen bg-[#F6F3EB] font-sans flex flex-col relative text-right"
      style={{ fontFamily: "'Cairo', sans-serif" }}
      dir="rtl"
    >
      <audio 
        ref={audioRef} 
        onEnded={() => setIsPlaying(false)} 
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
      />

      <header className="bg-[#114638] text-white p-4 sm:px-6 shadow-md rounded-b-[30px] sticky top-0 z-40">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight">Quran Hub</h1>
              <p className="text-xs sm:text-sm text-[#D1A740] font-bold mt-0.5">منصة القرآن الكريم الشاملة</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4 relative">
            <span className="hidden sm:inline-flex items-center gap-1.5 bg-white/10 px-4 py-1.5 rounded-full text-sm">
              <Mic size={14} /> {toArabicNumeral(reciters.length)} قراء
            </span>
            
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className="bg-white/10 p-2 sm:p-2.5 rounded-xl hover:bg-white/20 transition duration-200"
            >
              <Settings size={20} className="sm:w-6 sm:h-6" />
            </button>

            {showSettings && (
              <div className="absolute top-14 left-0 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 text-gray-700 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-2 text-xs font-bold text-gray-400 bg-gray-50 uppercase tracking-wider">إعدادات القراءة</div>
                
                <div className="px-4 py-2 border-b border-gray-50">
                  <span className="block text-xs font-bold text-[#114638] mb-2">الرواية الحالية:</span>
                  <select 
                    className="w-full bg-gray-50 border border-gray-200 text-sm rounded-lg p-2 outline-none"
                    value={selectedNarration}
                    onChange={(e) => setSelectedNarration(e.target.value)}
                  >
                    {narrations.map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>

                <button 
                  onClick={() => setShowTajweed(!showTajweed)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 text-sm transition"
                >
                  <div className="flex items-center gap-3">
                    <BookA size={18} className="text-[#114638]" /> 
                    <span>تفعيل أحكام التجويد</span>
                  </div>
                  <div className={`w-8 h-4 rounded-full relative transition-colors ${showTajweed ? 'bg-[#114638]' : 'bg-gray-300'}`}>
                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform ${showTajweed ? 'left-0.5' : 'right-0.5'}`}></div>
                  </div>
                </button>

                <button className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-sm transition">
                  <Type size={18} className="text-[#114638]" /> نوع الخط (Font)
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-sm transition">
                  <Layers size={18} className="text-[#114638]" /> تخطيط المصحف (Layout)
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto p-4 sm:p-6 pb-44">
        {activeTab === 'reading' && readingSurah ? (
          <div className="animate-in fade-in zoom-in-95 duration-300">
            <button 
              onClick={() => setActiveTab('surahs')}
              className="flex items-center gap-2 text-[#114638] font-bold mb-6 hover:bg-white/50 px-4 py-2 rounded-xl transition-colors"
            >
              <ChevronRight size={20} /> عودة للقائمة
            </button>

            <div className="bg-white rounded-[30px] p-6 sm:p-10 shadow-lg text-center border-t-4 border-[#D1A740]">
              <div className="flex flex-wrap justify-center gap-3 mb-8">
                <span className="bg-gray-50 border border-gray-100 text-gray-500 text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <BookOpen size={14} className="text-[#D1A740]"/> الجزء {toArabicNumeral(1)}
                </span>
                <span className="bg-gray-50 border border-gray-100 text-gray-500 text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <Bookmark size={14} className="text-[#D1A740]"/> الحزب {toArabicNumeral(1)}
                </span>
                <span className="bg-gray-50 border border-gray-100 text-gray-500 text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <Hash size={14} className="text-[#D1A740]"/> صفحة {toArabicNumeral(1)}
                </span>
              </div>

              <h2 className="text-3xl font-bold text-[#114638] mb-8 border-b-2 border-gray-100 pb-4 inline-block px-8">
                سورة {readingSurah.name}
              </h2>
              
              <div className="text-[#114638] text-2xl sm:text-4xl leading-loose sm:leading-[3rem]" style={{ fontFamily: "'Amiri Quran', serif" }}>
                <div className="flex flex-wrap justify-center gap-x-2 gap-y-4 items-baseline">
                  {mockVerseData.map(word => (
                    <span 
                      key={word.id}
                      onClick={() => { setSelectedWord(word); setSelectedAyah(null); }}
                      className={`cursor-pointer transition-all px-1 rounded-md ${selectedWord?.id === word.id ? 'bg-[#D1A740]/20 text-[#D1A740] font-bold' : 'hover:bg-gray-100'} ${showTajweed && word.tajweed ? 'border-b-2 border-green-500' : ''}`}
                    >
                      {word.text}
                    </span>
                  ))}
                  {mockAyahDetails.sajda.exists && (
                    <span className="text-[#114638] mx-1" title="موضع سجود">۩</span>
                  )}
                  <span 
                    onClick={() => { setSelectedAyah(mockAyahDetails); setSelectedWord(null); }}
                    className={`cursor-pointer mx-2 transition-transform transform hover:scale-110 ${selectedAyah ? 'text-[#114638]' : 'text-[#D1A740]'}`}
                  >
                    ﴿{toArabicNumeral(1)}﴾
                  </span>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-dashed border-gray-200 text-sm text-gray-500 flex flex-col sm:flex-row items-center justify-center gap-4">
                <div className="flex items-center gap-1.5"><InfoIcon size={16} className="text-[#114638]"/> اضغط على الكلمة (للإعراب والصرف)</div>
                <div className="hidden sm:block text-gray-300">|</div>
                <div className="flex items-center gap-1.5"><BookOpenText size={16} className="text-[#D1A740]"/> اضغط على رقم الآية (للتفسير والمتشابهات)</div>
              </div>
            </div>

            {selectedWord && (
              <div className="mt-6 bg-[#114638] text-white rounded-[20px] p-6 shadow-xl flex flex-col sm:flex-row gap-6 items-center justify-between animate-in slide-in-from-bottom-5">
                <div className="text-right flex-1 w-full">
                  <h3 className="text-2xl font-bold text-[#D1A740] mb-2 font-quran">{selectedWord.text}</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
                    <div className="bg-white/10 rounded-xl p-3">
                      <span className="block text-xs text-gray-400 mb-1">الجذر اللغوي</span>
                      <span className="font-bold">{selectedWord.root}</span>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3">
                      <span className="block text-xs text-gray-400 mb-1">التحليل الصرفي</span>
                      <span className="font-bold text-sm">{selectedWord.type}</span>
                    </div>
                    {showTajweed && selectedWord.tajweed && (
                      <div className="bg-green-500/20 border border-green-500/30 rounded-xl p-3">
                        <span className="block text-xs text-green-300 mb-1">حكم التجويد</span>
                        <span className="font-bold text-green-100">{selectedWord.tajweed}</span>
                      </div>
                    )}
                  </div>
                </div>
                <button onClick={() => setSelectedWord(null)} className="bg-white/10 hover:bg-white/20 p-3 rounded-full transition self-start sm:self-center">
                  <X size={20} />
                </button>
              </div>
            )}

            {selectedAyah && (
              <div className="mt-6 bg-white border border-gray-100 rounded-[20px] p-6 shadow-xl flex flex-col gap-5 animate-in slide-in-from-bottom-5 relative">
                <button onClick={() => setSelectedAyah(null)} className="absolute top-4 left-4 text-gray-400 hover:text-gray-700 bg-gray-50 p-2 rounded-full transition">
                  <X size={20} />
                </button>
                
                <h3 className="text-xl font-bold text-[#114638] border-b pb-3 pr-2">خيارات الآية ﴿{toArabicNumeral(selectedAyah.number)}﴾</h3>
                
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                  <div className="flex items-center gap-2 text-blue-800 font-bold mb-2">
                    <BookOpenText size={18} /> موضوع الآية
                  </div>
                  <p className="text-sm text-blue-900">{selectedAyah.theme}</p>
                </div>

                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 text-[#114638] font-bold">
                      <AlignRight size={18} /> التفسير
                    </div>
                    <select 
                      className="bg-gray-50 border border-gray-200 text-[#114638] text-sm rounded-lg focus:ring-[#D1A740] focus:border-[#D1A740] block p-2 outline-none"
                      value={selectedTafsirBook}
                      onChange={(e) => setSelectedTafsirBook(e.target.value)}
                    >
                      {tafsirBooks.map(book => <option key={book} value={book}>{book}</option>)}
                    </select>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <span className="font-bold text-[#114638] ml-2">[{selectedTafsirBook}]</span>
                    {selectedAyah.tafsir}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-[#D1A740] font-bold mb-2">
                    <LinkIcon size={18} /> المتشابهات اللفظية
                  </div>
                  <div className="bg-[#FFFDF8] border border-[#F0E6D2] p-4 rounded-xl space-y-4">
                    {selectedAyah.mutashabihat.map((m, i) => (
                      <div key={i} className="text-sm border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                        <span className="font-bold text-[#114638] bg-white px-2 py-1 rounded-md border border-gray-100">
                          سورة {m.surah} ﴿{toArabicNumeral(m.ayah)}﴾
                        </span>
                        <p className="mt-3 font-quran text-lg text-gray-700 leading-loose">
                          {highlightPhrase(m.text, m.phraseText)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        ) : (
          <>
            <div className="mb-6 sm:mb-8 space-y-4">
              <div className="flex bg-white rounded-[20px] p-1.5 shadow-sm overflow-x-auto hide-scrollbar">
                <button 
                  onClick={() => { setActiveTab('surahs'); setSearchQuery(''); }}
                  className={`flex-1 min-w-[80px] py-3 text-center font-bold rounded-[16px] text-sm transition-all duration-300 ${
                    activeTab === 'surahs' ? 'bg-[#114638] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  السور
                </button>
                <button 
                  onClick={() => { setActiveTab('juzs'); setSearchQuery(''); }}
                  className={`flex-1 min-w-[80px] py-3 text-center font-bold rounded-[16px] text-sm transition-all duration-300 ${
                    activeTab === 'juzs' ? 'bg-[#114638] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  الأجزاء
                </button>
                <button 
                  onClick={() => { setActiveTab('pages'); setSearchQuery(''); }}
                  className={`flex-1 min-w-[80px] py-3 text-center font-bold rounded-[16px] text-sm transition-all duration-300 ${
                    activeTab === 'pages' ? 'bg-[#114638] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  الصفحات
                </button>
                <button 
                  onClick={() => { setActiveTab('reciters'); setSearchQuery(''); }}
                  className={`flex-1 min-w-[80px] py-3 text-center font-bold rounded-[16px] text-sm transition-all duration-300 ${
                    activeTab === 'reciters' ? 'bg-[#114638] text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  القراء
                </button>
              </div>
              
              <div className="relative group">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={getSearchPlaceholder()}
                  className="w-full bg-white p-4 sm:p-5 rounded-[20px] shadow-sm outline-none text-sm sm:text-base text-gray-700 pr-12 pl-4 placeholder-gray-400 border border-transparent focus:border-[#114638]/20 transition-all"
                />
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-[#114638] transition-colors" size={22} />
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-20 text-[#114638]">
                <Loader2 size={40} className="animate-spin" />
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {activeTab === 'surahs' && filteredSurahs.map((surah) => (
                  <div key={surah.id} className="bg-white p-4 sm:p-5 rounded-[20px] flex flex-col sm:flex-row items-center justify-between shadow-sm hover:shadow-md transition-shadow duration-200 border border-transparent hover:border-gray-100 gap-4 sm:gap-0">
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-start">
                      <div className="bg-[#114638] text-white w-10 h-10 sm:w-12 sm:h-12 rounded-[12px] sm:rounded-[14px] flex items-center justify-center text-sm sm:text-base font-bold pt-1 shadow-sm shrink-0">
                        {toArabicNumeral(surah.id)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800 text-lg sm:text-xl leading-tight">{surah.name}</h3>
                        <p className="text-xs sm:text-sm text-gray-500 mt-1">{surah.reciter}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between w-full sm:w-auto gap-2 sm:gap-3 bg-gray-50 sm:bg-transparent p-2 sm:p-0 rounded-2xl">
                      <button 
                        onClick={() => openReadingMode(surah)}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-[#F6F3EB] text-[#114638] px-4 py-2.5 sm:p-3 rounded-xl sm:rounded-full font-bold text-sm hover:bg-[#D1A740] hover:text-white transition-colors"
                      >
                        <BookA size={18} />
                        <span className="sm:hidden">قراءة</span>
                      </button>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => togglePlay(surah)}
                          className={`${currentSurah?.id === surah.id && currentSurah?.reciter === surah.reciter && isPlaying ? 'bg-[#D1A740]' : 'bg-[#114638]'} text-white p-2.5 sm:p-3 rounded-full hover:opacity-90 transition-all duration-300 transform active:scale-95`}
                        >
                          {currentSurah?.id === surah.id && currentSurah?.reciter === surah.reciter && isPlaying 
                            ? <Pause size={18} fill="currentColor" className="sm:w-5 sm:h-5" /> 
                            : <Play size={18} fill="currentColor" className="sm:w-5 sm:h-5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {activeTab === 'juzs' && filteredJuzs.map((juz) => (
                  <div key={juz.id} className="bg-white p-4 sm:p-5 rounded-[20px] flex items-center justify-between shadow-sm hover:shadow-md transition-shadow duration-200 border border-transparent hover:border-gray-100 cursor-pointer">
                    <div className="flex items-center gap-4">
                      <div className="bg-[#D1A740] text-white w-10 h-10 sm:w-12 sm:h-12 rounded-[12px] sm:rounded-[14px] flex items-center justify-center text-sm sm:text-base font-bold pt-1 shadow-sm shrink-0">
                        {toArabicNumeral(juz.id)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800 text-lg sm:text-xl leading-tight">{juz.name}</h3>
                        <p className="text-xs sm:text-sm text-gray-500 mt-1">{juz.hizbs} • {juz.pagesRange}</p>
                      </div>
                    </div>
                    <ChevronRight size={24} className="text-gray-300" />
                  </div>
                ))}

                {activeTab === 'pages' && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {filteredPages.map((page) => (
                      <div key={page.id} className="bg-white p-4 rounded-[20px] flex flex-col items-center justify-center shadow-sm hover:shadow-md transition-all border border-transparent hover:border-[#114638]/20 cursor-pointer text-center group">
                        <div className="w-12 h-12 bg-gray-50 group-hover:bg-[#114638] rounded-full flex items-center justify-center mb-3 transition-colors">
                          <BookOpen size={20} className="text-[#114638] group-hover:text-white transition-colors" />
                        </div>
                        <h4 className="font-bold text-gray-800 mb-1">{page.name}</h4>
                        <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-1 rounded-md">{page.surahPreview}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'reciters' && filteredReciters.map((reciter) => (
                  <div 
                    key={reciter.id} 
                    onClick={() => handleReciterSelect(reciter)}
                    className="bg-white p-4 sm:p-5 rounded-[20px] flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-200 border border-transparent hover:border-[#114638]/20 cursor-pointer transform hover:-translate-y-0.5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="bg-[#114638] text-white w-10 h-10 sm:w-12 sm:h-12 rounded-[12px] sm:rounded-[14px] flex items-center justify-center text-lg sm:text-xl font-bold pt-1 shadow-sm">
                        {reciter.letter}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800 text-lg sm:text-xl leading-tight">{reciter.name}</h3>
                        <p className="text-[11px] sm:text-sm text-gray-500 mt-1">{reciter.desc}</p>
                      </div>
                    </div>

                    <button 
                      onClick={(e) => toggleFavorite(e, reciter.id)}
                      className={`${reciter.isFav ? 'text-[#114638]' : 'text-gray-300'} hover:scale-110 transition-transform pl-2 p-2`}
                    >
                      <Heart size={26} fill={reciter.isFav ? '#114638' : 'none'} className="sm:w-7 sm:h-7" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
        <div className="max-w-4xl mx-auto relative w-full h-full pointer-events-auto">
          {currentSurah && (
            <div className="absolute bottom-[88px] sm:bottom-[100px] left-4 right-4 sm:left-6 sm:right-6 bg-white/95 backdrop-blur-md border border-gray-100 p-4 sm:p-5 flex flex-col gap-3 shadow-2xl rounded-3xl animate-in slide-in-from-bottom-10 fade-in duration-300">
              <div className="flex items-center justify-between">
                <div className="flex-1 text-right pl-4 sm:pl-6">
                  <div className="flex items-center justify-start gap-3 mb-1">
                    <h4 className="font-bold text-gray-800 sm:text-lg">{currentSurah.name}</h4>
                    {isPlaying && (
                      <span className="flex gap-1 h-4 items-center">
                        <span className="w-1 bg-[#D1A740] animate-[bounce_1s_infinite] h-full rounded-t-sm"></span>
                        <span className="w-1 bg-[#D1A740] animate-[bounce_1.2s_infinite] h-2/3 rounded-t-sm"></span>
                        <span className="w-1 bg-[#D1A740] animate-[bounce_0.8s_infinite] h-full rounded-t-sm"></span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-gray-500 truncate max-w-[150px] sm:max-w-xs">{currentSurah.reciter}</p>
                </div>

                <div className="flex gap-3 sm:gap-4 items-center flex-row-reverse">
                  <button 
                    onClick={toggleMiniPlayerPlay}
                    className="bg-[#114638] text-white p-3.5 sm:p-4 rounded-full shadow-lg hover:shadow-xl hover:bg-[#0d362b] transition-all transform active:scale-95"
                  >
                    {isPlaying ? <Pause size={22} fill="currentColor" className="sm:w-7 sm:h-7" /> : <Play size={22} fill="currentColor" className="sm:w-7 sm:h-7" />}
                  </button>
                  <button 
                    onClick={() => {
                      audioRef.current?.pause();
                      setIsPlaying(false);
                      setCurrentSurah(null);
                    }}
                    className="text-gray-400 hover:text-gray-700 p-2 transition-colors bg-gray-50 rounded-full mr-1 sm:mr-2"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs font-bold text-gray-400" dir="ltr">
                <span>{formatTime(currentTime)}</span>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={duration ? (currentTime / duration) * 100 : 0} 
                  onChange={handleSeek}
                  className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#D1A740]"
                />
                <span>{formatTime(duration)}</span>
              </div>
            </div>
          )}

          <div className="bg-white border-t border-gray-100 flex justify-around items-center p-2 sm:p-3 pb-safe z-40 rounded-t-[32px] sm:rounded-[32px] sm:mb-4 sm:mx-4 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
            <button 
              onClick={() => handleNavClick('quran')}
              className={`flex flex-col items-center p-2 sm:p-3 w-20 sm:w-24 transition-all duration-300 ${bottomNav === 'quran' ? 'text-[#D1A740] transform -translate-y-1' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <BookOpen size={24} className={`sm:w-7 sm:h-7 ${bottomNav === 'quran' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              <span className="text-[11px] sm:text-xs mt-1.5 font-bold">القرآن</span>
            </button>
            
            <button 
              onClick={() => handleNavClick('reciters')}
              className={`flex flex-col items-center p-2 sm:p-3 w-20 sm:w-24 transition-all duration-300 ${bottomNav === 'reciters' ? 'text-[#D1A740] transform -translate-y-1' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Mic size={24} className={`sm:w-7 sm:h-7 ${bottomNav === 'reciters' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              <span className="text-[11px] sm:text-xs mt-1.5 font-bold">القراء</span>
            </button>
            
            <button 
              onClick={() => handleNavClick('favorites')}
              className={`flex flex-col items-center p-2 sm:p-3 w-20 sm:w-24 transition-all duration-300 ${bottomNav === 'favorites' ? 'text-[#D1A740] transform -translate-y-1' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Heart size={24} className={`sm:w-7 sm:h-7 ${bottomNav === 'favorites' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              <span className="text-[11px] sm:text-xs mt-1.5 font-bold">المفضلة</span>
            </button>
            
            <button 
              onClick={() => handleNavClick('gift')}
              className={`flex flex-col items-center p-2 sm:p-3 w-20 sm:w-24 transition-all duration-300 ${bottomNav === 'gift' ? 'text-[#D1A740] transform -translate-y-1' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Gift size={24} className={`sm:w-7 sm:h-7 ${bottomNav === 'gift' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              <span className="text-[11px] sm:text-xs mt-1.5 font-bold">هدية</span>
            </button>
          </div>
        </div>
      </div>

      {showGiftModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-[32px] w-full max-w-md p-6 sm:p-8 shadow-2xl animate-in zoom-in-95 fade-in duration-200">
            <div className="flex justify-between items-center mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#114638] flex items-center gap-2">
                هدية 🎁
              </h2>
              <button 
                onClick={() => setShowGiftModal(false)}
                className="text-gray-400 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 p-2 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="bg-[#F6F3EB] rounded-[24px] p-8 sm:p-10 mb-6 sm:mb-8 relative border-r-4 sm:border-r-8 border-[#D1A740] shadow-inner">
              <p className="text-center text-xl sm:text-2xl text-gray-800 leading-relaxed font-bold">
                {currentDua}
              </p>
            </div>

            <div className="flex gap-3 sm:gap-4">
              <button 
                onClick={() => {
                  const randomIndex = Math.floor(Math.random() * duas.length);
                  setCurrentDua(duas[randomIndex]);
                }}
                className="flex-1 bg-[#F6F3EB] text-[#114638] font-bold py-4 sm:py-5 rounded-[20px] text-lg flex justify-center items-center gap-2 hover:bg-[#e8e4d8] transition-colors"
              >
                <RefreshCw size={20} />
                جديد
              </button>
              <button className="flex-1 bg-[#114638] text-white font-bold py-4 sm:py-5 rounded-[20px] text-lg flex justify-center items-center gap-2 shadow-lg hover:bg-[#0d362b] transition-colors">
                <Share2 size={20} />
                مشاركة
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 16px); }
        .font-quran { font-family: 'Amiri Quran', serif; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}


