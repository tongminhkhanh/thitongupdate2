import React from 'react';

interface MenuModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MenuModal: React.FC<MenuModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/20 dark:bg-slate-900/60 backdrop-blur-sm transition-opacity opacity-100" 
        onClick={onClose}
      ></div>

      {/* Sidebar Panel */}
      <div className="relative w-full max-w-sm sm:max-w-md bg-white dark:bg-slate-800 h-full shadow-2xl overflow-y-auto animate-slide-in-right p-6 flex flex-col border-l border-slate-100 dark:border-slate-700">
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors z-10"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="mt-8 mb-8 border-b border-slate-100 dark:border-slate-700 pb-6">
           <div className="flex items-center gap-3 mb-3">
             <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200 dark:shadow-none">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
             </div>
             <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-none mb-1">TRỢ LÝ AI</h2>
                <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">TH ÍT ONG</p>
             </div>
           </div>
           <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Phiên bản Pro Teacher Edition</p>
        </div>

        <div className="space-y-8 flex-1">
          {/* Section: Features */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-2">
                Thông tin ứng dụng
            </h3>
            <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                Ứng dụng được thiết kế tối ưu hóa cho giáo viên Việt Nam, tích hợp công nghệ Gemini 2.5 Flash mới nhất để hỗ trợ soạn bài, làm đề và công tác chủ nhiệm.
                </p>
            </div>
          </section>

          {/* Section: Developer */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-2">
                Liên hệ phát triển
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-600">
                <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white text-sm">Tòng Minh Khánh</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">TH Ít Ong - Mường La - Sơn La</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-600">
                <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                </div>
                <div>
                   <a href="mailto:tongminhkhanh@gmail.com" className="font-bold text-slate-800 dark:text-white hover:text-blue-600 transition-colors text-sm">tongminhkhanh@gmail.com</a>
                   <p className="text-xs text-slate-500 dark:text-slate-400">Email hỗ trợ</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-600">
                <div className="w-10 h-10 rounded-full bg-green-50 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                </div>
                <div>
                   <a href="tel:0326439774" className="font-bold text-slate-800 dark:text-white hover:text-green-600 transition-colors text-sm">0326439774</a>
                   <p className="text-xs text-slate-500 dark:text-slate-400">Hotline</p>
                </div>
              </div>
            </div>
          </section>

          {/* Section: Donate */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-2">
                Mời Cà Phê
            </h3>
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-5 rounded-2xl border border-amber-100 dark:border-amber-800 shadow-sm relative overflow-hidden group">
               <div className="absolute top-0 right-0 -mt-2 -mr-2 w-16 h-16 bg-amber-200/40 dark:bg-amber-600/20 rounded-full blur-xl group-hover:bg-amber-300/40 transition-colors"></div>
               <div className="relative z-10 space-y-3">
                 <div className="flex justify-between items-center border-b border-amber-200/50 dark:border-amber-700/50 pb-2">
                    <span className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase">Ngân hàng</span>
                    <span className="font-bold text-slate-800 dark:text-white text-sm">BIDV</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-amber-200/50 dark:border-amber-700/50 pb-2">
                    <span className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase">Số tài khoản</span>
                    <div className="flex items-center gap-2">
                         <span className="font-mono font-bold text-slate-900 dark:text-white text-base tracking-wide">4130101771</span>
                         <button onClick={() => navigator.clipboard.writeText("4130101771")} className="text-amber-600 dark:text-amber-400 hover:text-amber-700" title="Sao chép">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                         </button>
                    </div>
                 </div>
                 <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase">Chủ tài khoản</span>
                    <span className="font-bold text-slate-900 dark:text-white text-sm uppercase">TONG MINH KHANH</span>
                 </div>
               </div>
            </div>
          </section>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 text-center">
          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal font-medium">
             &copy; 2024 TH Ít Ong. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};