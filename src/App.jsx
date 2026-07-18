import React, { useState, useEffect, useRef } from 'react';
import { 
  Home, Activity, MessageCircle, AlertCircle, ShieldAlert, 
  Battery, BatteryMedium, BatteryWarning, BatteryCharging,
  ArrowLeft, Copy, CheckCircle2, UserCog, BarChart3, Phone,
  ThumbsUp, BookOpen, Clock
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

// 莫蘭迪色系配置 (低感官刺激)
const theme = {
  bg: 'bg-stone-50', // 柔和的石灰白底色
  cardBg: 'bg-white',
  text: 'text-stone-700',
  textLight: 'text-stone-500',
  primary: 'bg-teal-600 hover:bg-teal-700 text-white', // 沉穩的鼠尾草綠
  primaryLight: 'bg-teal-50 text-teal-800 border-teal-200',
  secondary: 'bg-stone-200 hover:bg-stone-300 text-stone-800',
  sos: 'bg-rose-500 hover:bg-rose-600 text-white', // 柔和的警示紅
  border: 'border-stone-200',
  success: 'text-emerald-600 bg-emerald-50',
};

// SOS 情境資料庫
const sosSituations = [
  { id: 'criticized', label: '被主管批評或糾正', icon: AlertCircle },
  { id: 'confused', label: '聽不懂工作指令', icon: BookOpen },
  { id: 'joke', label: '同事開玩笑，不知道怎麼回', icon: MessageCircle },
  { id: 'overload', label: '環境太吵 / 感覺快崩潰了', icon: Activity },
  { id: 'conflict', label: '和別人發生爭執', icon: ShieldAlert },
  { id: 'other', label: '其他狀況', icon: CheckCircle2 },
];

const sosScripts = {
  criticized: [
    "我現在情緒有點激動，需要一點時間消化您的建議。我可以晚點再跟您討論嗎？",
    "謝謝您的指導。為了確保我完全理解，我可以把您剛才說的寫下來再向您確認嗎？"
  ],
  confused: [
    "不好意思，我對剛剛的指令有點不太確定。可以請您用文字寫下來，或者分步驟告訴我嗎？",
    "我想確認一下我的理解對不對，您的意思是...（重複自己理解的部分）？"
  ],
  joke: [
    "(微笑點頭不說話，或直接轉移話題)",
    "我不太擅長接這個玩笑，我們還是先討論工作進度好嗎？"
  ],
  overload: [
    "我覺得現在環境有點吵雜，我需要去安靜的地方休息 5 分鐘，稍後就回來。",
    "我現在感覺有點過載，需要戴一下降噪耳機專心處理事情。"
  ]
};

// 角色扮演情境資料庫
const roleplayScenarios = [
  {
    id: 'ask_leave',
    title: '向主管請假',
    description: '練習如何清楚、有禮貌地向主管表達需要請假的需求。',
    estimatedTime: '3 分鐘'
  },
  {
    id: 'clarify_task',
    title: '釐清模糊任務',
    description: '當主管說「這個隨便弄一下就好」時，如何具體確認標準。',
    estimatedTime: '5 分鐘'
  }
];

const Button = ({ children, onClick, variant = 'primary', className = '', icon: Icon, fullWidth = false }) => {
  const baseStyle = "flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-medium transition-colors duration-200 text-lg";
  const variants = {
    primary: theme.primary,
    secondary: theme.secondary,
    sos: theme.sos,
    outline: `border-2 ${theme.border} bg-transparent hover:bg-stone-100 ${theme.text}`
  };
  
  return (
    <button 
      onClick={onClick} 
      className={`${baseStyle} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {Icon && <Icon size={24} />}
      {children}
    </button>
  );
};

const Card = ({ children, className = '', onClick }) => (
  <div 
    onClick={onClick}
    className={`${theme.cardBg} rounded-2xl p-6 shadow-sm border ${theme.border} ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} ${className}`}
  >
    {children}
  </div>
);

export default function WorkAnchorApp() {
  const [currentView, setCurrentView] = useState('home'); // home, checkin, sos_breathe, sos_situation, sos_script, roleplay_list, roleplay_chat, coach_dashboard
  const [userRole, setUserRole] = useState('user'); // user, coach
  const [emotionState, setEmotionState] = useState(null); // 1-4 scale
  const [selectedSOS, setSelectedSOS] = useState(null);
  
  // 導覽輔助函數
  const navigate = (view) => {
    window.scrollTo(0, 0);
    setCurrentView(view);
  };

  const TopBar = () => (
    <header className={`${theme.cardBg} border-b ${theme.border} p-4 sticky top-0 z-10 flex justify-between items-center`}>
      <div className="flex items-center gap-2">
        <div className={`p-2 rounded-lg ${theme.primary}`}>
          <Home size={20} className="text-white" />
        </div>
        <h1 className={`text-xl font-bold ${theme.text}`}>職航星 WorkAnchor</h1>
      </div>
      <div className="flex gap-2">
        {userRole === 'coach' ? (
          <button onClick={() => setUserRole('user')} className={`text-sm px-3 py-2 rounded-lg ${theme.secondary}`}>
            切換至個案視角
          </button>
        ) : (
          <button onClick={() => navigate('coach_dashboard')} className={`text-sm px-3 py-2 rounded-lg ${theme.secondary}`}>
            切換至就服員後台
          </button>
        )}
        {currentView !== 'home' && currentView !== 'coach_dashboard' && (
          <button onClick={() => navigate('home')} className={`text-sm px-4 py-2 rounded-lg ${theme.secondary} flex items-center gap-1 font-medium`}>
            <ArrowLeft size={16} /> 回首頁
          </button>
        )}
      </div>
    </header>
  );

  const HomeView = () => (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="text-center py-6">
        <h2 className={`text-2xl font-bold ${theme.text} mb-2`}>早安，小明</h2>
        <p className={theme.textLight}>今天是 2026 年 7 月 3 日，星期五。</p>
      </div>

      {!emotionState && (
        <Card className="bg-amber-50 border-amber-200">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-amber-900 mb-1">今日上班報到</h3>
              <p className="text-amber-700">請記錄您現在的能量狀態</p>
            </div>
            <Button variant="primary" onClick={() => navigate('checkin')}>開始記錄</Button>
          </div>
        </Card>
      )}

      {/* 核心痛點解決：巨大的 SOS 按鈕 */}
      <button 
        onClick={() => navigate('sos_breathe')}
        className={`w-full ${theme.sos} rounded-3xl p-8 flex flex-col items-center justify-center gap-4 shadow-lg transform transition active:scale-95`}
      >
        <AlertCircle size={64} className="text-white" />
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-2">我需要幫忙</h2>
          <p className="text-rose-100 text-lg">發生狀況了 / 我現在很焦慮</p>
        </div>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
        <Card onClick={() => navigate('roleplay_list')} className="flex flex-col items-center text-center p-8">
          <div className={`p-4 rounded-full ${theme.primaryLight} mb-4`}>
            <MessageCircle size={32} />
          </div>
          <h3 className={`text-xl font-bold ${theme.text} mb-2`}>職場對話練習</h3>
          <p className={theme.textLight}>預演常見情境，減少未知的焦慮</p>
        </Card>

        <Card className="flex flex-col items-center text-center p-8 opacity-70 cursor-not-allowed">
          <div className={`p-4 rounded-full ${theme.secondary} mb-4`}>
            <BookOpen size={32} />
          </div>
          <h3 className={`text-xl font-bold ${theme.text} mb-2`}>我的應對筆記</h3>
          <p className={theme.textLight}>檢視過去的事件與學到的策略</p>
          <span className="mt-4 text-xs bg-stone-200 px-2 py-1 rounded">即將開放</span>
        </Card>
      </div>
    </div>
  );

  const CheckInView = () => {
    const batteries = [
      { level: 4, label: '能量充滿，感覺平靜', icon: Battery, color: 'text-emerald-500' },
      { level: 3, label: '還可以，有點小緊張', icon: BatteryMedium, color: 'text-blue-500' },
      { level: 2, label: '覺得累，需要安靜', icon: BatteryWarning, color: 'text-amber-500' },
      { level: 1, label: '非常焦慮，快沒電了', icon: BatteryCharging, color: 'text-rose-500' },
    ];

    const handleSelect = (level) => {
      setEmotionState(level);
      // 這裡可以發送 API 到後台
      setTimeout(() => navigate('home'), 500);
    };

    return (
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center py-4">
          <h2 className={`text-2xl font-bold ${theme.text} mb-2`}>您現在的能量狀態如何？</h2>
          <p className={theme.textLight}>這會幫助我們了解您的狀況。點擊最符合的選項。</p>
        </div>
        <div className="space-y-4">
          {batteries.map((b) => (
            <button
              key={b.level}
              onClick={() => handleSelect(b.level)}
              className={`w-full flex items-center p-6 rounded-2xl border-2 ${theme.border} hover:bg-stone-100 transition-colors bg-white text-left`}
            >
              <b.icon size={40} className={`${b.color} mr-4`} />
              <span className={`text-xl font-medium ${theme.text}`}>{b.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const SOSBreatheView = () => {
    const [timeLeft, setTimeLeft] = useState(10); // 展示用，縮短為10秒
    const [phase, setPhase] = useState('吸氣');

    useEffect(() => {
      if (timeLeft > 0) {
        const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
        // 簡單的 4秒吸, 4秒吐, 2秒停 模擬
        if (timeLeft % 10 >= 6) setPhase('吸氣...');
        else if (timeLeft % 10 >= 2) setPhase('慢慢吐氣...');
        else setPhase('暫停...');
        return () => clearTimeout(timer);
      } else {
        navigate('sos_situation');
      }
    }, [timeLeft]);

    return (
      <div className="max-w-md mx-auto flex flex-col items-center justify-center min-h-[60vh] space-y-12">
        <div className="text-center">
          <h2 className={`text-2xl font-bold ${theme.text} mb-2`}>我們一起先深呼吸</h2>
          <p className={theme.textLight}>系統準備中，請跟著圓圈呼吸，預計 10 秒</p>
        </div>
        
        {/* CSS 呼吸動畫 */}
        <div className="relative flex items-center justify-center w-64 h-64">
          <div className={`absolute w-full h-full bg-teal-100 rounded-full opacity-50 ${phase === '吸氣...' ? 'animate-ping' : ''}`} style={{ animationDuration: '4s' }}></div>
          <div className="z-10 w-48 h-48 bg-teal-600 rounded-full flex items-center justify-center shadow-lg transition-transform duration-1000" style={{ transform: phase === '吸氣...' ? 'scale(1.1)' : 'scale(0.9)' }}>
            <span className="text-white text-2xl font-bold">{phase}</span>
          </div>
        </div>

        <Button variant="secondary" onClick={() => navigate('sos_situation')}>
          我好一點了，直接進入下一步
        </Button>
      </div>
    );
  };

  const SOSSituationView = () => (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center py-4">
        <h2 className={`text-2xl font-bold ${theme.text} mb-2`}>發生了什麼事？</h2>
        <p className={theme.textLight}>請點擊最接近的狀況，不用自己打字。</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sosSituations.map((sit) => (
          <button
            key={sit.id}
            onClick={() => {
              setSelectedSOS(sit.id);
              navigate('sos_script');
            }}
            className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 ${theme.border} bg-white hover:bg-stone-100 transition-colors`}
          >
            <sit.icon size={40} className="text-stone-500 mb-4" />
            <span className={`text-xl font-medium ${theme.text}`}>{sit.label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const SOSScriptView = () => {
    const [copiedIndex, setCopiedIndex] = useState(null);
    const scripts = sosScripts[selectedSOS] || sosScripts['other'];
    const situationLabel = sosSituations.find(s => s.id === selectedSOS)?.label;

    const handleCopy = (text, index) => {
      navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    };

    const handleEscalate = () => {
      // 模擬發送資料給後台
      alert(`已將您的狀況：「${situationLabel}」通知就服員，請稍候。`);
      navigate('home');
    };

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="bg-teal-50 border-teal-200">
          <h2 className="text-xl font-bold text-teal-900 mb-2">AI 建議：</h2>
          <p className="text-teal-800 text-lg leading-relaxed">
            遇到「{situationLabel}」感到焦慮是很正常的。您沒有做錯任何事，只是需要時間處理訊息。
            <br/><br/>您可以試著直接說，或者複製下面的文字傳訊息給對方：
          </p>
        </Card>

        <div className="space-y-4">
          {scripts?.map((script, index) => (
            <div key={index} className="bg-white p-6 rounded-2xl border border-stone-300 shadow-sm relative">
              <p className={`text-lg ${theme.text} mb-4 pr-12`}>{script}</p>
              <button 
                onClick={() => handleCopy(script, index)}
                className={`absolute top-4 right-4 p-3 rounded-lg flex flex-col items-center ${copiedIndex === index ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-100 hover:bg-stone-200 text-stone-600'}`}
              >
                {copiedIndex === index ? <CheckCircle2 size={24} /> : <Copy size={24} />}
                <span className="text-xs mt-1 font-medium">{copiedIndex === index ? '已複製' : '複製'}</span>
              </button>
            </div>
          ))}
        </div>

        <div className="pt-8 space-y-4">
          <div className="text-center text-stone-500 font-medium">如果這些文字沒有幫助，或者您覺得無法處理：</div>
          <Button variant="sos" fullWidth icon={Phone} onClick={handleEscalate}>
            聯絡就服員尋求協助
          </Button>
        </div>
      </div>
    );
  };

  const RoleplayListView = () => (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center py-4">
        <h2 className={`text-2xl font-bold ${theme.text} mb-2`}>職場對話練習</h2>
        <p className={theme.textLight}>選擇一個情境，和虛擬同事進行文字對話練習。</p>
      </div>
      <div className="space-y-4">
        {roleplayScenarios.map((scenario) => (
          <Card key={scenario.id} onClick={() => navigate('roleplay_chat')} className="hover:border-teal-500 transition-colors">
            <div className="flex justify-between items-start">
              <div>
                <h3 className={`text-xl font-bold ${theme.text} mb-2`}>{scenario.title}</h3>
                <p className={`${theme.textLight} mb-4`}>{scenario.description}</p>
                <span className="inline-flex items-center gap-1 text-sm bg-stone-100 text-stone-600 px-3 py-1 rounded-full">
                  <Clock size={14} /> 預計 {scenario.estimatedTime}
                </span>
              </div>
              <div className={`p-3 rounded-full ${theme.primaryLight}`}>
                <MessageCircle size={24} />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );

  const RoleplayChatView = () => {
    // 模擬 LLM 對話狀態 (單一路徑模擬)
    const [messages, setMessages] = useState([
      { role: 'system', text: '情境：你需要向主管請下週五的假去回診。主管現在走過來問你工作進度。' },
      { role: 'ai', text: '主管：小明，那個報表弄得怎麼樣了？' }
    ]);
    const [step, setStep] = useState(0);
    const [feedback, setFeedback] = useState(null);

    const handleOptionSelect = (optionText, aiResponse, isEnd, feedbackText) => {
      setMessages([...messages, { role: 'user', text: optionText }]);
      
      setTimeout(() => {
        if (isEnd) {
          setFeedback(feedbackText);
        } else {
          setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
          setStep(step + 1);
        }
      }, 1000);
    };

    return (
      <div className="max-w-2xl mx-auto flex flex-col h-[80vh]">
        <div className="text-center py-4 border-b border-stone-200">
          <h2 className={`text-xl font-bold ${theme.text}`}>練習：向主管請假</h2>
        </div>
        
        {/* 對話顯示區 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-100 rounded-lg my-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-4 rounded-2xl ${
                msg.role === 'user' ? 'bg-teal-600 text-white rounded-br-none' : 
                msg.role === 'system' ? 'bg-stone-200 text-stone-600 text-center w-full text-sm font-medium' :
                'bg-white text-stone-800 border border-stone-200 rounded-bl-none shadow-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {feedback && (
            <div className="mt-8 p-6 bg-emerald-50 border border-emerald-200 rounded-2xl animate-in fade-in slide-in-from-bottom-4">
              <h3 className="flex items-center gap-2 text-emerald-800 font-bold text-lg mb-2">
                <ThumbsUp size={24} /> 練習完成！具體反饋：
              </h3>
              <p className="text-emerald-900 leading-relaxed">{feedback}</p>
              <Button className="mt-4" onClick={() => navigate('roleplay_list')}>完成並回到列表</Button>
            </div>
          )}
        </div>

        {/* 使用者選項區 (高度結構化，不用打字) */}
        {!feedback && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-stone-500 mb-2">請選擇您的回應：</p>
            {step === 0 && (
              <>
                <button onClick={() => handleOptionSelect("報告主管，報表預計下午三點前完成。另外，我想請問下週五我可以請假嗎？", "主管：下週五？怎麼突然要請假？", false)} className="w-full text-left p-4 rounded-xl border-2 border-stone-300 hover:border-teal-500 bg-white transition-colors">
                  先回報進度，再順勢提出請假需求 (推薦)
                </button>
                <button onClick={() => handleOptionSelect("我下週五要請假。", "主管：呃...好，但報表進度呢？", true, "這句話意思很清楚。但如果能先回答主管關於報表的問題，並加上「請問」，主管會覺得您更有禮貌且負責喔！")} className="w-full text-left p-4 rounded-xl border-2 border-stone-300 hover:border-teal-500 bg-white transition-colors">
                  直接說要請假
                </button>
              </>
            )}
            {step === 1 && (
              <>
                <button onClick={() => handleOptionSelect("因為我要去醫院回診，已經掛好號了。這週會把急件都先處理完。", null, true, "非常棒的回應！您不僅說明了具體原因（回診），還主動告知了工作安排（處理急件），這會讓主管非常放心。")} className="w-full text-left p-4 rounded-xl border-2 border-stone-300 hover:border-teal-500 bg-white transition-colors">
                  說明原因，並補充工作安排 (推薦)
                </button>
                <button onClick={() => handleOptionSelect("私事。", null, true, "雖然隱私很重要，但在職場上，可以稍微給出大方向，例如「需要辦點私事」或「醫療需求」，主管比較容易核准。下次可以試試看多加一點點說明。")} className="w-full text-left p-4 rounded-xl border-2 border-stone-300 hover:border-teal-500 bg-white transition-colors">
                  只說「私事」
                </button>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const CoachDashboardView = () => {
    // 模擬後台數據
    const cases = [
      { name: '王小明', status: 'red', sosCount: 2, lastCheckIn: '10:00 AM' },
      { name: '林志豪', status: 'green', sosCount: 0, lastCheckIn: '08:30 AM' },
      { name: '陳美玲', status: 'yellow', sosCount: 1, lastCheckIn: '09:15 AM' },
    ];

    const chartData = [
      { name: '聽不懂指令', count: 12 },
      { name: '被批評', count: 8 },
      { name: '環境吵雜', count: 15 },
      { name: '人際衝突', count: 5 },
    ];

    return (
      <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-stone-800">輔導數據中心 (Dashboard)</h2>
            <p className="text-stone-500">檢視所有個案狀態與求救熱點分析</p>
          </div>
          <Button variant="outline" onClick={() => setUserRole('user')} icon={UserCog}>切換回個案測試</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 個案燈號監控區 */}
          <Card className="col-span-1 md:col-span-1 space-y-4">
            <h3 className="font-bold text-lg border-b pb-2 flex items-center gap-2">
              <Activity size={20}/> 即時情緒燈號
            </h3>
            <div className="space-y-3">
              {cases.map((c, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg border border-stone-200">
                  <div>
                    <div className="font-bold">{c.name}</div>
                    <div className="text-xs text-stone-500">最後更新: {c.lastCheckIn}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    {c.sosCount > 0 && <span className="text-xs bg-rose-100 text-rose-700 px-2 py-1 rounded-full font-bold">SOS: {c.sosCount}</span>}
                    <div className={`w-4 h-4 rounded-full ${
                      c.status === 'red' ? 'bg-rose-500 animate-pulse' : 
                      c.status === 'yellow' ? 'bg-amber-400' : 'bg-emerald-500'
                    }`}></div>
                  </div>
                </div>
              ))}
            </div>
            <Button fullWidth variant="secondary" className="mt-4">檢視所有個案</Button>
          </Card>

          {/* 求救熱點圖表區 */}
          <Card className="col-span-1 md:col-span-2">
            <h3 className="font-bold text-lg border-b pb-2 flex items-center gap-2 mb-6">
              <BarChart3 size={20}/> 本月 SOS 觸發熱點分析
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{fill: '#78716c', fontSize: 12}} axisLine={false} tickLine={false} />
                  <YAxis tick={{fill: '#78716c', fontSize: 12}} axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{fill: '#f5f5f4'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}/>
                  <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-sm text-stone-500 mt-4">
              洞察：多數求救發生在「環境吵雜」與「聽不懂指令」。建議針對此廠區安排環境評估，並對主管進行明確指令下達宣導。
            </p>
          </Card>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${theme.bg} font-sans`}>
      <TopBar />
      <main className="container mx-auto px-4 py-8 pb-24">
        {userRole === 'coach' && currentView !== 'coach_dashboard' ? (
           // 如果是就服員身分，強制導向 dashboard
           useEffect(() => navigate('coach_dashboard'), [])
        ) : null}

        {currentView === 'home' && <HomeView />}
        {currentView === 'checkin' && <CheckInView />}
        {currentView === 'sos_breathe' && <SOSBreatheView />}
        {currentView === 'sos_situation' && <SOSSituationView />}
        {currentView === 'sos_script' && <SOSScriptView />}
        {currentView === 'roleplay_list' && <RoleplayListView />}
        {currentView === 'roleplay_chat' && <RoleplayChatView />}
        {currentView === 'coach_dashboard' && <CoachDashboardView />}
      </main>
    </div>
  );
}