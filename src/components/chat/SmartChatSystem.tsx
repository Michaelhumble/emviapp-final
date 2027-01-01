import React, { useState, useRef, useEffect } from 'react';
import { OPEN_SUNSHINE_EVENT } from '@/lib/sunshine/open';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { X, Loader2, Settings, Mic } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { SmartChatButton } from './SmartChatButton';
import { MobileChatInput } from './MobileChatInput';
import { useIsMobile } from '@/hooks/use-mobile';
import { getAnswer, languageFor, starterButtons } from './sunshineHelp';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { SunshineDraft } from './SunshineDraft';
import { guidedAnswer } from './sunshineHiring';
import { sunshine5Answer } from './sunshine5Client';
import { fields, freshness, type Preferences } from './sunshineSearch';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/context/auth';
interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  draft?: string;
  mode?: 'guidance' | 'model' | 'rehearsal';
  suggestions?: string[];
  ctaButtons?: Array<{
    label: string;
    route: string;
    icon?: string;
    variant?: 'primary' | 'secondary';
  }>;
}

// Remount on an account change so late answers cannot enter another visitor's chat.
const SmartChatSystem: React.FC = () => {
  const { user } = useAuth();
  return <SunshineSession key={user?.id ?? 'guest'} />;
};

const SunshineSession: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener(OPEN_SUNSHINE_EVENT, open);
    return () => window.removeEventListener(OPEN_SUNSHINE_EVENT, open);
  }, []);
  const privateBeta = import.meta.env.VITE_SUNSHINE5_PREVIEW === 'true';
  const [localRehearsal, setLocalRehearsal] = useState(false);
  const siteLanguage = useLanguagePreference();
  const [language, setLanguage] = useState(siteLanguage);
  useEffect(() => setLanguage(siteLanguage), [siteLanguage]);
  const prefs = useRef<Preferences | undefined>(undefined);
  const vi = language === 'vi';
  const [messages, setMessages] = useState<Message[]>([]);
  const latestReply = [...messages].reverse().find(message => !message.isUser);
  const pending = useRef(false);
  const session = useRef(0);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatPreference, setChatPreference] = useState<'left' | 'right' | 'auto'>(() => {
    try {
      const saved = localStorage.getItem('chat-button-preference');
      return saved === 'left' || saved === 'right' ? saved : 'auto';
    } catch { return 'auto'; }
  });
  const [showSettings, setShowSettings] = useState(false);
  
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const chatSurfaceRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const location = useLocation();
  const { isSignedIn, userRole } = useAuth();
  useEffect(() => {
    if (!isOpen || !isMobile || !window.visualViewport) return;
    const viewport = window.visualViewport;
    const update = () => {
      const surface = chatSurfaceRef.current;
      if (!surface) return;
      surface.style.setProperty('--sunshine-top', viewport.offsetTop + 'px');
      surface.style.setProperty('--sunshine-height', viewport.height + 'px');
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, [isOpen, isMobile]);

  // Build route-aware + role-aware initial CTAs
  const getInitialCTAs = (
    path: string,
    signedIn: boolean,
    role?: string
  ): Array<{ label: string; route: string; variant?: 'primary' | 'secondary' }> => {
    const ctas: Array<{ label: string; route: string; variant?: 'primary' | 'secondary' }> = [];

    const isAuthRoute = path.startsWith('/auth') || path === '/signin' || path === '/login';
    if (isAuthRoute) {
      ctas.push(
        { label: 'Sign In', route: '/signin', variant: 'primary' },
        { label: 'Sign Up', route: '/auth/signup', variant: 'secondary' }
      );
      return ctas;
    }

    if (path === '/jobs' || /^\/jobs\/in\//.test(path) || /^\/jobs\/[^/]+\/[^/]+$/.test(path)) {
      ctas.push(
        { label: '📝 Post a Job', route: '/post-job', variant: 'primary' },
        { label: '🔍 Find Artists', route: '/artists', variant: 'secondary' }
      );
    } else if (/^\/jobs\/[^/]+$/.test(path) && !/^\/jobs\/in\//.test(path)) {
      ctas.push(
        { label: 'Apply Now', route: `${path}?apply=1`, variant: 'primary' },
        { label: 'Contact', route: '/contact', variant: 'secondary' }
      );
    } else if (path === '/salons') {
      ctas.push({ label: '🏢 List Your Salon', route: '/posting/salon', variant: 'primary' });
    } else if (path === '/artists') {
      ctas.push(
        { label: 'Browse Artists', route: '/artists', variant: 'primary' },
        { label: 'Contact Artist', route: '/contact', variant: 'secondary' }
      );
    } else if (/^\/artists\/[^/]+$/.test(path)) {
      ctas.push(
        { label: 'Contact This Artist', route: '/contact', variant: 'primary' },
        { label: 'Book Now', route: '/booking-services', variant: 'secondary' }
      );
    } else if (path === '/booking-services') {
      ctas.push({ label: 'Book Now', route: '/booking-services', variant: 'primary' });
    } else if (path === '/contact') {
      ctas.push({ label: 'Open Contact Form', route: '/contact', variant: 'primary' });
    } else if (path === '/pricing' && signedIn) {
      ctas.push({ label: 'Upgrade Plan', route: '/pricing', variant: 'primary' });
    } else if (path === '/dashboard/artist/booking-calendar-new') {
      ctas.push(
        { label: 'Invite Client', route: '/dashboard/artist/booking-calendar-new?invite=1', variant: 'primary' },
        { label: 'Upgrade Plan', route: '/pricing', variant: 'secondary' }
      );
    } else if (path === '/dashboard/artist/inbox') {
      ctas.push(
        { label: 'Respond', route: '/dashboard/artist/inbox', variant: 'primary' },
        { label: 'Book Now', route: '/booking-services', variant: 'secondary' }
      );
    }

    // Role-aware preference injection
    const prependIfMissing = (btn: { label: string; route: string; variant?: 'primary' | 'secondary' }) => {
      if (!ctas.find(b => b.label === btn.label)) ctas.unshift(btn);
    };

    if (role === 'owner') {
      prependIfMissing({ label: '📝 Post a Job', route: '/post-job', variant: 'primary' });

    } else if (role === 'artist') {
      prependIfMissing({ label: 'Find Jobs', route: '/jobs', variant: 'primary' });
      prependIfMissing({ label: 'Build Portfolio', route: '/profile', variant: 'secondary' });
    }

    return ctas;
  };

  const pageButtons = getInitialCTAs(location.pathname, isSignedIn, userRole ?? undefined);
  const greeting: Message = {
    id: 'welcome', isUser: false, timestamp: new Date(),
    text: vi ? 'Dạ, Sunshine đây! Hôm nay mình cần tìm việc, tuyển thợ hay mua bán tiệm? Kể Sunshine nghe nha!'
      : 'Hi, I’m Little Sunshine! Tell me what you’re looking for — work, wonderful people for your team, or your next salon. Let’s find your next step together.',
    suggestions: vi ? ['Tìm việc', 'Tuyển thợ'] : ['Find work', 'Hire staff'],
    ctaButtons: !vi && pageButtons.length ? pageButtons : starterButtons(language).slice(2),
  };

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current && messages.length) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages.length, isOpen]);

  // Save preference changes
  useEffect(() => {
    try { localStorage.setItem('chat-button-preference', chatPreference); } catch { /* Storage may be unavailable in private browsing. */ }
  }, [chatPreference]);
  const reset = () => {
    session.current++;
    prefs.current = undefined;
    setLanguage(siteLanguage);
    setMessages([]);
    setInputMessage('');
    setShowSettings(false);
  };

  const switchRehearsal = () => {
    if (!privateBeta || pending.current) return;
    reset();
    setLocalRehearsal(value => !value);
  };

  const handleSendMessage = async (input: string) => {
    const text = input.trim();
    if (!text || pending.current) return;
    const lang = languageFor(text, language);
    const turn = session.current;
    const id = String(messages.length + 1);
    if (text.length > 1000) return;
    pending.current = true;
    setLanguage(lang);
    setMessages(prev => [...prev, { id, text, isUser: true, timestamp: new Date() }]);
    setInputMessage('');
    setIsLoading(true);
    try {
      if (privateBeta || import.meta.env.VITE_SUNSHINE5_ENABLED === 'true') {
        const answer = await sunshine5Answer(text, lang, messages, async body => {
          if (privateBeta) {
            if (localRehearsal) {
              const { rehearseSunshine } = await import('./sunshine5Rehearsal');
              return rehearseSunshine(body);
            }
            const response = await fetch('/api/sunshine5-preview', {
              method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body),
              cache:'no-store', credentials:'same-origin', signal:AbortSignal.timeout(15000),
            });
            return response.ok ? response.json() : null;
          }
          const { data, error } = await supabase.functions.invoke('sunshine5-core', { body });
          return error ? null : data;
        });
        if (turn === session.current) {
          const mode = privateBeta && localRehearsal && answer.mode ? 'rehearsal' as const : answer.mode;
          setMessages(prev => [...prev, { id: id + '-reply', ...answer, mode, isUser: false, timestamp: new Date() }]);
        }
        return;
      }
      const guided = await guidedAnswer(text, lang, prefs.current, async city => {
        // The existing visitor client enforces grants and RLS. Never escalate a failed read.
        const { data, error } = await supabase.from('jobs').select(fields)
          .eq('status', 'active').is('seed_tag', null).or(freshness(Date.now()))
          .ilike('location', '%' + city + '%').order('created_at', { ascending: false }).limit(100);
        if (error || !data) throw new Error('jobs_unavailable');
        return data;
      });
      if (turn !== session.current) return;
      prefs.current = guided?.prefs;
      const answer = guided ?? await getAnswer(text, lang, async () => {
        if (!window.isSecureContext && (window.matchMedia('(display-mode: standalone)').matches ||
            ('standalone' in navigator && navigator.standalone))) return null;
        const { data, error } = await supabase.functions.invoke('sunshine-api', {
          body: { message: text, platform: 'website' },
        });
        return error ? null : data;
      });
      if (turn === session.current) {
        setMessages(prev => [...prev, { id: id + '-reply', ...answer, isUser: false, timestamp: new Date() }]);
      }
    } finally {
      pending.current = false;
      setIsLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Smart Chat Button */}
      <SmartChatButton
        onClick={() => setIsOpen(true)}
        isOpen={isOpen}
        userPreferredSide={chatPreference}
        language={language}
      />

      {/* Professional Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={chatSurfaceRef}
            onKeyDown={event => { if (event.key === 'Escape') setIsOpen(false); }}
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            role="dialog" aria-label="Little Sunshine"
            className={`fixed flex flex-col overflow-hidden ${isMobile ? 'emvi-sunshine-mobile inset-x-2 w-auto' : 'emvi-sunshine-desktop bottom-6 right-6 w-96 h-[600px]'} z-[10000]`}
            style={{
              background: 'linear-gradient(145deg, #ffffff 0%, #fefefe 100%)',
              borderRadius: '28px',
              border: '1px solid rgba(255, 255, 255, 0.8)',
              boxShadow: `
                0 32px 64px -12px rgba(0, 0, 0, 0.18),
                0 0 0 1px rgba(255, 255, 255, 0.9),
                inset 0 1px 0 rgba(255, 255, 255, 1),
                0 2px 4px rgba(251, 191, 36, 0.1)
              `,
              backdropFilter: 'blur(20px)',
            }}
          >
            <header className="shrink-0 border-b border-platinum bg-soft-gold px-3 py-3 text-obsidian">
              <div className="flex items-center gap-2">
                <img className="h-12 w-12 shrink-0 rounded-full object-contain" alt="" src="/images/little-sunshine-2.png" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold leading-tight">Little Sunshine{privateBeta ? " 5.0" : ""}</h3>
                  <button type="button" disabled={isLoading} onClick={() => setLanguage(vi ? 'en' : 'vi')}
                    className="text-sm underline underline-offset-2">{vi ? 'English' : 'Tiếng Việt'}</button>
                </div>
                <button type="button" aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-lg" aria-label={vi ? 'Cài đặt' : 'Chat settings'}><Settings size={18} /></button>
                <button type="button" onClick={() => setIsOpen(false)} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg"
                  aria-label={vi ? 'Đóng' : 'Close chat'}><X size={20} /></button>
              </div>
              {privateBeta && <div className="mt-2 space-y-1 text-xs leading-snug text-obsidian" role="note">
                <p>{vi ? 'Bản thử riêng: chỉ hướng dẫn và tạo bản nháp để xem. Không nhập thông tin riêng tư; không đăng tin thật.'
                    : 'Private test: guidance and draft previews only. Use fictional details; nothing is posted.'}</p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span role="status">{localRehearsal ? (vi?'Thử hướng dẫn ngay trên máy; chưa kết nối giọng nói':'Local shared-guidance rehearsal; voice not connected') : latestReply ? latestReply.mode==='model' ? (vi?'Đã kết nối AI':'Shared AI connected') : latestReply.mode==='guidance' ? (vi?'Đã kết nối hướng dẫn':'Shared guidance connected') : (vi?'Chưa kết nối được':'Connection unavailable') : (vi?'Sẵn sàng thử':'Ready to test')}</span>
                  <a className="inline-flex min-h-11 items-center gap-1 font-medium underline underline-offset-2" href="https://dashboard.retellai.com/org_2J34BqJketokHghO/agents/agent_6e2131dd6ce8fe07151998aa1b?test_panel=open&test_mode=audio" target="_blank" rel="noopener noreferrer"><Mic size={15} aria-hidden="true"/>{vi?'Thử giọng nói':'Test voice'}</a>
                </div>
                <button type="button" disabled={isLoading} onClick={switchRehearsal} className="min-h-10 rounded-lg border border-platinum bg-white px-3 font-medium disabled:opacity-50" aria-pressed={localRehearsal}>
                  {localRehearsal ? (vi?'Trở lại thử kết nối AI':'Return to connected test') : (vi?'Thử hướng dẫn không kết nối':'Try local rehearsal')}
                </button>
                {localRehearsal && <p>{vi?'Chỉ dùng dữ liệu giả. Không gửi, lưu, gọi hay tính phí.':'Fictional details only. No messages, calls, saves or charges.'}</p>}
              </div>}
              {showSettings && <div className="mt-2 space-y-2 text-sm">
                <p>{vi ? 'Vị trí nút chat' : 'Chat button position'}</p>
                <div className="flex flex-wrap gap-2">
                  {(['auto','left','right'] as const).map(option => (
                    <button key={option} type="button" onClick={() => setChatPreference(option)}
                      aria-pressed={chatPreference === option}
                      className="rounded-full border border-platinum px-3 py-1 aria-pressed:bg-sunshine">
                      {vi ? { auto: 'Tự động', left: 'Trái', right: 'Phải' }[option] : option}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={reset} className="underline">
                  {vi ? 'Xóa cuộc trò chuyện' : 'Clear conversation'}
                </button>
              </div>}
            </header>

            {/* Messages Container */}
            <div
              ref={chatContainerRef} role="log" aria-live="polite"
              className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-pearl p-3"
            >
              {[greeting, ...messages].map(message => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`min-w-0 max-w-[90%] rounded-2xl px-5 py-4 relative ${
                      message.isUser
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg'
                        : 'bg-white border border-gray-100 text-gray-800 shadow-lg'
                    }`}
                    style={{
                      boxShadow: message.isUser
                        ? '0 8px 25px rgba(251, 146, 60, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                        : '0 4px 20px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    <p className="text-sm leading-relaxed font-medium whitespace-pre-wrap break-words">{message.text}</p>
                    
                    {message.draft !== undefined && <SunshineDraft draft={message.draft} vi={vi}
                      onEdit={draft => setMessages(prev => prev.map(item => item.id === message.id ? { ...item, draft } : item))} />}
                    {message.suggestions && (message.id === 'welcome' || messages[messages.length-1]?.id === message.id) &&
                      <div className="mt-3 flex flex-wrap gap-2">
                        {message.suggestions.map(choice => (
                          <button key={choice} type="button" disabled={isLoading || !!inputMessage.trim()}
                            className="rounded-xl bg-sunshine px-3 py-2 text-sm font-semibold text-obsidian disabled:opacity-50"
                            onClick={() => handleSendMessage(choice)}>{choice}</button>
                        ))}
                      </div>}
                    {message.ctaButtons && message.ctaButtons.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="mt-4 space-y-3"
                      >
                        <div className="flex flex-wrap gap-2">
                          {message.ctaButtons.map((button, buttonIndex) => (
                            <motion.a
                              key={buttonIndex}
                              href={button.route}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: buttonIndex * 0.04 }}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className={`inline-flex max-w-full break-words items-center px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
                                button.variant === 'primary'
                                  ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg hover:shadow-xl'
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              }`}
                              style={{
                                boxShadow: button.variant === 'primary' 
                                  ? '0 4px 15px rgba(168, 85, 247, 0.4)' 
                                  : 'none'
                              }}
                            >
                              <span className="min-w-0">{button.label}</span>
                            </motion.a>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Loading State */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-lg">
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
                      <span className="text-sm text-gray-600">{vi ? 'Sunshine đang suy nghĩ…' : 'Sunshine is thinking…'}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Mobile-optimized Input Section */}
            <MobileChatInput
              language={language}
              inputMessage={inputMessage}
              setInputMessage={setInputMessage}
              onSendMessage={() => handleSendMessage(inputMessage)}
              isLoading={isLoading}
              isMobile={isMobile}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

export default SmartChatSystem;

