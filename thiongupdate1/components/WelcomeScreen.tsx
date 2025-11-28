import React, { useEffect, useState } from 'react';

interface WelcomeScreenProps {
  onStart: () => void;
  isDarkMode?: boolean;
  toggleTheme?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart, isDarkMode, toggleTheme }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-slate-50 dark:bg-slate-900 font-sans transition-colors duration-500">
      
      {/* Dark Mode Toggle */}
      {toggleTheme && (
        <div className="absolute top-6 right-6 z-50 animate-fade-in">
             <button
                onClick={toggleTheme}
                className="p-3 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all focus:outline-none"
                title={isDarkMode ? "Chuyển sang chế độ Sáng" : "Chuyển sang chế độ Tối"}
             >
                {isDarkMode ? (
                   <svg className="w-6 h-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                   </svg>
                ) : (
                   <svg className="w-6 h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                   </svg>
                )}
             </button>
        </div>
      )}

      {/* Decorative Background Elements (Education Theme) */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Soft Blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-blue-200/30 dark:bg-blue-900/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-amber-200/30 dark:bg-amber-900/20 rounded-full blur-[100px] animate-pulse delay-1000"></div>
        
        {/* Doodle Pattern Overlay */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]" style={{backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'}}></div>
      </div>

      {/* Main Content */}
      <div className={`relative z-10 max-w-4xl mx-auto px-6 text-center transition-all duration-1000 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        
        {/* Icon / Logo */}
        <div className="mb-8 inline-flex p-4 bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700">
           <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
             <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
             </svg>
           </div>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold mb-6 text-slate-900 dark:text-white tracking-tight">
          TRỢ LÝ AI <span className="text-blue-600 dark:text-blue-400">TH ÍT ONG</span>
        </h1>

        {/* Description */}
        <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-600 dark:text-slate-300 mb-10 leading-relaxed">
          Đồng hành cùng thầy cô trong kỷ nguyên số. 
          <br className="hidden sm:block"/>
          Soạn giáo án, sáng tạo bài giảng và quản lý lớp học dễ dàng hơn bao giờ hết.
        </p>

        {/* Feature Pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
           <span className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-full text-sm font-semibold shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-green-500"></span> Giáo án 5512
           </span>
           <span className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-full text-sm font-semibold shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-purple-500"></span> AI Đa phương tiện
           </span>
           <span className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-full text-sm font-semibold shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-amber-500"></span> Hỗ trợ chuyên môn
           </span>
        </div>

        {/* CTA Button */}
        <div className="relative group inline-block">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full blur opacity-30 group-hover:opacity-60 transition duration-200"></div>
            <button 
                onClick={onStart}
                className="relative flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold text-lg transition-all shadow-xl transform group-hover:translate-y-[-2px]"
            >
                <span>Vào Lớp Học Số</span>
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
            </button>
        </div>

        {/* Footer Credit */}
        <div className="mt-16 pt-8 border-t border-slate-200/60 dark:border-slate-700/60">
           <p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wide">
             Developed by Tòng Minh Khánh &bull; Trường Tiểu học Ít Ong &bull; Sơn La
           </p>
        </div>
      </div>
    </div>
  );
};