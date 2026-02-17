import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  BarChart, Bar, ReferenceDot, ReferenceLine, Label
} from 'recharts';
import { 
  LayoutDashboard, Table, RefreshCcw, AlertCircle, 
  TrendingUp, Calendar, Filter, ChevronDown, Check,
  Activity, CheckSquare, Square, Calculator, PieChart, Wallet,
  Globe, Coins, ArrowRight, ArrowUp, ArrowDown, Info, Clock, Building2, Landmark,
  Sparkles, Bot, MessageSquare, Loader2, Save, CloudUpload, BookOpen, X, Shield, Zap, Target,
  Eye, EyeOff, FileText, Send, User, Award, TrendingDown, Percent, GitCompare,
  Play, Pause, FastForward, Rewind
} from 'lucide-react';

// --- Configuration ---
const SPREADSHEET_ID = '1tIGOFFP9Ef8x2RJ4hdLBHPyB2lRW4-H6mtXZNwc9HfM'; 
const MAIN_SHEET_NAME = 'รวม'; 
const HOLDINGS_SHEET_NAME = 'ราคาปัจจุบัน';
const LOG_SHEET_NAME = 'log'; 
const apiKey = "AIzaSyC0A2N-IS9f5TMvfCwY_gOi1rbl7Tn3xdc"; // API Key for Gemini

// *** สำคัญ: นำ URL ที่ได้จากการ Deploy Apps Script มาวางตรงนี้ครับ ***
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbw0AHC5mZGgwg7CipOYBm3VBTkL_QA5MJ69ZCcuBreMkeEMu3u3KHH1xLDKD--2eVTyQg/exec'; 

const PLAN_NAMES = [
  'แผนเชิงรุก 35', 'แผนลงทุนพื้นฐานทั่วไป', 'แผนตราสารหนี้', 'แผนเงินฝากและตราสารหนี้ระยะสั้น',
  'แผนเชิงรุก 20', 'แผนเชิงรุก 65', 'แผนหุ้นไทย', 'แผนกองทุนอสังหาริมทรัพย์ไทย',
  'แผนหุ้นต่างประเทศ', 'แผนมุ่งคุ้มครองเงินต้น 1', 'แผนตราสารหนี้ต่างประเทศ', 'แผนทองคำ',
  'แผนเชิงรุก 75', 'แผนกองทุนรวมวายุภักษ์', 'แผนเกษียณสบายใจ 2569', 'แผนการลงทุนตามหลักชะรีอะฮ์'
];

const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', 
  '#6366f1', '#84cc16', '#d946ef', '#14b8a6', '#e11d48', '#22c55e', '#0ea5e9', '#a855f7'
];

// --- Data Constants ---
const GPF_KNOWLEDGE_BASE = `
ข้อมูลเจาะลึก  แผนการลงทุน กบข. (อัปเดต กันยายน-พฤศจิกายน 2568):
1. แผนหุ้นต่างประเทศ: ตลาดพัฒนาแล้ว 65%, ตลาดเกิดใหม่ 35% (Microsoft, Google, TSMC, Tencent)
2. แผนหุ้นไทย: ADVANC, KBANK, PTT, SCB, GULF
3. แผนอสังหาฯ ไทย: CPNREIT, FTREIT, WHART
4. แผนทองคำ: SPDR Gold Trust
`;

const PLAN_INFO_DATA = [
  {
    group: "กลุ่มที่ 1: เน้นปลอดภัย & รักษาเงินต้น (Defensive)",
    icon: Shield,
    color: "emerald",
    plans: [
      { name: "แผนตราสารหนี้ (Fixed Income Plan)", risk: "ระดับ 4", policy: "ตราสารหนี้ไทย 100%", allocation: ["รัฐบาลไทย 40%", "เอกชนไทย 25%", "ระยะสั้น 35%"], performance: ["3Y: +3.43%"] },
      { name: "แผนตราสารหนี้ต่างประเทศ", risk: "ระดับ 5", policy: "ตราสารหนี้โลก", allocation: ["รัฐบาลโลก 70%", "เอกชนโลก 30%"], performance: ["3Y: +0.90%"] },
      { name: "แผนเงินฝากและตราสารหนี้ระยะสั้น", risk: "ระดับ 1-2", policy: "เงินฝาก", allocation: ["เงินฝาก 100%"], performance: ["Low Risk"] }
    ]
  },
  {
    group: "กลุ่มที่ 2: เน้นการเติบโต (Growth)",
    icon: Zap,
    color: "blue",
    plans: [
      { name: "แผนหุ้นต่างประเทศ", risk: "ระดับ 6", policy: "หุ้นทั่วโลก", allocation: ["DM 65%", "EM 35%"], performance: ["3Y: +9.90%"] },
      { name: "แผนหุ้นไทย", risk: "ระดับ 6", policy: "หุ้นไทย SET", allocation: ["หุ้นไทย 100%"], performance: ["3Y: -6.93%"] },
      { name: "แผนเชิงรุก 75", risk: "ระดับ 6", policy: "หุ้นโลกสัดส่วนสูง", allocation: ["หุ้นโลก ~50%", "หุ้นไทย ~10%", "อื่นๆ ~40%"], performance: ["High Risk High Return"] }
    ]
  },
  {
    group: "กลุ่มที่ 3: ทางเลือก (Alternative)",
    icon: Coins,
    color: "amber",
    plans: [
      { name: "แผนทองคำ", risk: "ระดับ 8", policy: "ทองคำโลก", allocation: ["Gold 100%"], performance: ["Since Inception: +20%"] },
      { name: "แผนอสังหาฯ ไทย", risk: "ระดับ 8", policy: "REITs ไทย", allocation: ["Prop Fund/REITs 100%"], performance: ["3Y: -1.46%"] }
    ]
  }
];

const ALLOCATION_TABLE_DATA = [
  { asset: "ตราสารหนี้ไทย", main: "37.14", agg35: "28.67", agg65: "7.53", agg75: "4.81", globalEq: "-" },
  { asset: "ตราสารหนี้โลก", main: "25.72", agg35: "17.57", agg65: "8.03", agg75: "5.90", globalEq: "-" },
  { asset: "ตราสารทุนไทย (หุ้นไทย)", main: "3.10", agg35: "5.85", agg65: "11.41", agg75: "12.26", globalEq: "-" },
  { asset: "ตราสารทุนโลก (พัฒนาแล้ว)", main: "6.88", agg35: "16.70", agg65: "32.82", agg75: "35.36", globalEq: "65.93" },
  { asset: "ตราสารทุนโลก (ตลาดเกิดใหม่)", main: "2.55", agg35: "8.50", agg65: "15.02", agg75: "17.23", globalEq: "34.07" },
  { asset: "อสังหาริมทรัพย์", main: "7.90", agg35: "8.56", agg65: "7.53", agg75: "5.35", globalEq: "-" },
  { asset: "โครงสร้างพื้นฐาน", main: "5.15", agg35: "5.26", agg65: "4.20", agg75: "3.74", globalEq: "-" },
  { asset: "สินค้าโภคภัณฑ์", main: "4.57", agg35: "4.09", agg65: "4.49", agg75: "4.30", globalEq: "-" },
  { asset: "สินทรัพย์ทางเลือกอื่น", main: "6.98", agg35: "4.80", agg65: "8.97", agg75: "11.05", globalEq: "-" },
  { asset: "ทองคำ", main: "0.01", agg35: "-", agg65: "-", agg75: "-", globalEq: "-" },
];

// --- Components ---

// Ticker Row with Controls
const TickerRow = ({ date, items, baseDuration = 160 }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(1); // 1 = Normal, 0.2 = Fast
  const [direction, setDirection] = useState('normal'); // 'normal' (left) | 'reverse' (right)

  const duration = baseDuration * speed;

  return (
    <div className="flex items-center bg-slate-900 border-b border-slate-800 relative z-30">
      {/* Controls */}
      <div className="flex items-center gap-1 px-2 py-1 bg-slate-800 z-40 shadow-md border-r border-slate-700">
         {/* Button Left */}
         <button 
           onClick={() => setDirection('normal')} 
           className={`p-1 rounded transition-colors ${direction === 'normal' ? 'text-emerald-400 bg-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`} 
           title="วิ่งซ้าย (ปกติ)"
         >
            <Rewind className="w-3 h-3" />
         </button>
         
         {/* Button Right */}
         <button 
           onClick={() => setDirection('reverse')} 
           className={`p-1 rounded transition-colors ${direction === 'reverse' ? 'text-emerald-400 bg-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`} 
           title="วิ่งขวา (ย้อนกลับ)"
         >
            <FastForward className="w-3 h-3" />
         </button>

         {/* Button Pause/Play */}
         <button 
           onClick={() => setIsPaused(!isPaused)} 
           className={`p-1 rounded transition-colors ${isPaused ? 'text-yellow-400' : 'text-slate-300 hover:text-white hover:bg-white/5'}`} 
           title={isPaused ? "เล่น" : "หยุด"}
         >
            {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
         </button>

         {/* Button Speed */}
         <button 
           onClick={() => setSpeed(prev => prev === 1 ? 0.2 : 1)} 
           className={`p-1 rounded transition-colors ${speed < 1 ? 'text-yellow-400 bg-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`} 
           title="เร่งความเร็ว"
         >
            <Zap className="w-3 h-3" />
         </button>
      </div>
      
      {/* Moving Content */}
      <div className="flex-1 overflow-hidden relative h-7">
        <div 
            className="flex items-center whitespace-nowrap absolute top-0 h-full"
            style={{ 
                animationName: 'ticker',
                animationDuration: `${duration}s`,
                animationTimingFunction: 'linear',
                animationIterationCount: 'infinite',
                animationPlayState: isPaused ? 'paused' : 'running',
                animationDirection: direction
            }}
        >
          {/* Loop content multiple times for seamless effect */}
          {[1, 2, 3].map(loopKey => (
              <React.Fragment key={loopKey}>
                 {items.map((item, i) => (
                    <span key={`${loopKey}-${i}`} className="inline-flex items-center mx-6 text-xs">
                      <span className="text-slate-500 mr-2 font-mono">[{date}]</span>
                      <span className="font-bold text-indigo-300 mr-2">{item.name}</span>
                      <span className="mr-2 font-mono text-white">{item.value.toLocaleString(undefined, {minimumFractionDigits: 4, maximumFractionDigits: 4})}</span>
                      <span className={`flex items-center ${item.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {item.change > 0 ? <ArrowUp className="w-3 h-3 mr-0.5" /> : item.change < 0 ? <ArrowDown className="w-3 h-3 mr-0.5" /> : null}
                          {item.change !== 0 ? Math.abs(item.percentChange).toFixed(2) + '%' : '-'}
                      </span>
                    </span>
                 ))}
              </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

const PlanGuideModal = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('info');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white z-10 sticky top-0">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-indigo-600" />
              คู่มือเจาะลึก 6 แผนการลงทุน กบข.
            </h2>
            <p className="text-sm text-slate-500 mt-1">ข้อมูล ณ วันที่ 30 กันยายน 2566</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>

        <div className="flex border-b border-slate-100 px-6">
            <button 
                onClick={() => setActiveTab('info')}
                className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'info' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <Info className="w-4 h-4" />
                ข้อมูลทั่วไป
            </button>
            <button 
                onClick={() => setActiveTab('allocation')}
                className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'allocation' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <FileText className="w-4 h-4" />
                ตารางสัดส่วนการลงทุน (เจาะลึก)
            </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-slate-50/50">
          {activeTab === 'info' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                {PLAN_INFO_DATA.map((group, idx) => (
                    <div key={idx} className="space-y-4">
                    <h3 className={`text-lg font-bold flex items-center gap-2 text-${group.color}-700 bg-${group.color}-50 p-3 rounded-lg border border-${group.color}-100`}>
                        <group.icon className={`w-5 h-5 text-${group.color}-600`} />
                        {group.group}
                    </h3>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {group.plans.map((plan, pIdx) => (
                        <div key={pIdx} className="border border-slate-200 rounded-xl p-5 hover:shadow-lg hover:border-indigo-200 transition-all bg-white group">
                            <h4 className="font-bold text-slate-800 text-lg mb-2 group-hover:text-indigo-600 transition-colors">{plan.name}</h4>
                            <div className="space-y-3 text-sm text-slate-600">
                            <p><span className="font-semibold text-slate-700">⚠️ ความเสี่ยง:</span> <span className="text-orange-600 font-medium">{plan.risk}</span></p>
                            <p><span className="font-semibold text-slate-700">🎯 นโยบาย:</span> {plan.policy}</p>
                            {plan.allocation && (
                                <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                <span className="font-semibold text-slate-700 text-xs uppercase tracking-wide">📊 สัดส่วนโดยประมาณ:</span>
                                <ul className="list-disc list-inside pl-1 mt-1 space-y-1 text-xs text-slate-500">
                                    {plan.allocation.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                                </div>
                            )}
                            <div className="flex flex-wrap gap-2 pt-2">
                                {plan.performance.map((perf, i) => (
                                <span key={i} className={`px-2 py-1 rounded text-xs font-bold border ${perf.includes('-') ? 'bg-red-50 text-red-600 border-red-100' : 'bg-green-50 text-green-600 border-green-100'}`}>
                                    {perf}
                                </span>
                                ))}
                            </div>
                            {plan.target && <p className="text-indigo-600 bg-indigo-50 p-2 rounded text-xs border border-indigo-100">👤 <b>เหมาะกับใคร:</b> {plan.target}</p>}
                            {plan.caution && <p className="text-red-600 bg-red-50 p-2 rounded text-xs border border-red-100">⛔ <b>ข้อควรระวัง:</b> {plan.caution}</p>}
                            {plan.note && <p className="text-amber-600 bg-amber-50 p-2 rounded text-xs border border-amber-100">📝 <b>จุดสังเกต:</b> {plan.note}</p>}
                            </div>
                        </div>
                        ))}
                    </div>
                    </div>
                ))}
            </div>
          )}

          {activeTab === 'allocation' && (
            <div className="animate-in fade-in slide-in-from-right-2 duration-300">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-4 bg-indigo-50 border-b border-indigo-100">
                        <h3 className="text-lg font-bold text-indigo-900 flex items-center gap-2">
                            <FileText className="w-5 h-5" />
                            ตารางเปรียบเทียบสัดส่วนการลงทุนรายสินทรัพย์ (%)
                        </h3>
                        <p className="text-sm text-indigo-600 mt-1">เปรียบเทียบแผนยอดนิยม เพื่อให้เห็นการกระจายความเสี่ยง (ข้อมูล ณ 30 ก.ย. 66)</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-xs">
                                <tr>
                                    <th className="p-4 border-b border-slate-200 sticky left-0 bg-slate-100 min-w-[200px]">ประเภทสินทรัพย์</th>
                                    <th className="p-4 text-center border-b border-slate-200 text-indigo-600 bg-indigo-50/50">แผนหลัก</th>
                                    <th className="p-4 text-center border-b border-slate-200">เชิงรุก 35</th>
                                    <th className="p-4 text-center border-b border-slate-200">เชิงรุก 65</th>
                                    <th className="p-4 text-center border-b border-slate-200">เชิงรุก 75</th>
                                    <th className="p-4 text-center border-b border-slate-200 text-blue-600 bg-blue-50/50">หุ้นต่างประเทศ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {ALLOCATION_TABLE_DATA.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-4 font-medium text-slate-700 sticky left-0 bg-white shadow-sm border-r border-slate-100">{row.asset}</td>
                                        <td className="p-4 text-center font-medium bg-indigo-50/30">{row.main}</td>
                                        <td className="p-4 text-center text-slate-600">{row.agg35}</td>
                                        <td className="p-4 text-center text-slate-600">{row.agg65}</td>
                                        <td className="p-4 text-center text-slate-600">{row.agg75}</td>
                                        <td className="p-4 text-center font-bold text-blue-600 bg-blue-50/30">{row.globalEq}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-slate-50 font-bold text-slate-800">
                                <tr>
                                    <td className="p-4 sticky left-0 bg-slate-50 border-r border-slate-200">รวม</td>
                                    <td className="p-4 text-center bg-indigo-50/50">100.00</td>
                                    <td className="p-4 text-center">100.00</td>
                                    <td className="p-4 text-center">100.00</td>
                                    <td className="p-4 text-center">100.00</td>
                                    <td className="p-4 text-center bg-blue-50/50">100.00</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
                <div className="mt-6 bg-yellow-50 border border-yellow-100 p-4 rounded-xl text-sm text-yellow-800">
                    <h4 className="font-bold flex items-center gap-2 mb-2">💡 ข้อสังเกตสำคัญ:</h4>
                    <ul className="list-disc list-inside space-y-1">
                        <li><b>แผนหลัก:</b> กระจายความเสี่ยงสูงสุด มีตราสารหนี้รวมกว่า 60% เน้นรักษาเงินต้น</li>
                        <li><b>กลุ่มแผนเชิงรุก:</b> ยิ่งตัวเลขสูง (35 -{'>'} 75) สัดส่วน <b>หุ้นโลก (ตราสารทุนโลก)</b> ยิ่งสูงขึ้นตามลำดับ</li>
                        <li><b>แผนเชิงรุก 75:</b> เป็นแผนที่มีสัดส่วนหุ้นโลกตลาดพัฒนาแล้วสูงที่สุดในกลุ่มแผนผสม (35.36%)</li>
                    </ul>
                </div>
            </div>
          )}
        </div>
        <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl text-center">
            <button onClick={onClose} className="px-6 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors font-medium">
                ปิดหน้าต่าง
            </button>
        </div>
      </div>
    </div>
  );
};

const AIChatModal = ({ isOpen, onClose, planInfo, latestData, estimation, rawData, logData }) => {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'สวัสดีครับ ผมคือ AI กูรู กบข. 🤖\nท่านสามารถสอบถามข้อมูลเจาะลึกได้ทุกเรื่อง เช่น:\n- แผนหุ้นต่างประเทศถือหุ้นอะไรบ้าง?\n- วันนี้ราคาประเมินแผนทองคำเป็นเท่าไหร่?\n- แนวโน้มแผนหุ้นไทยใน 30 วันที่ผ่านมาเป็นอย่างไร?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      // 1. Prepare Plan Info Context
      const planInfoText = planInfo.map(group => {
        return `${group.group}:\n` + group.plans.map(p => 
            `  * ${p.name}: ความเสี่ยง ${p.risk}, นโยบาย "${p.policy}", ผลตอบแทนย้อนหลัง ${p.performance.join(', ')}`
        ).join('\n');
      }).join('\n\n');

      // 2. Prepare Historical Data Context (Last 30 records)
      // Format: Date: PlanA=Val, PlanB=Val...
      const historicalDataText = rawData.slice(-30).map(item => {
          const plansStr = Object.entries(item.plans).map(([key, val]) => `${key}=${val}`).join(', ');
          return `วันที่ ${item.date}: ${plansStr}`;
      }).join('\n');

      // 3. Prepare Log Data Context (Last 20 records)
      const logDataText = logData.slice(-20).map(log => 
        `[${log.timestamp}] ช่วง ${log.period}: Foreign=${log.foreign}, Thai=${log.thai}, Property=${log.property}, Gold=${log.gold}`
      ).join('\n');

      // 4. Combine All Knowledge
      const prompt = `
        คุณคือผู้ช่วยอัจฉริยะด้านกองทุน กบข. (GPF Guru)
        
        ใช้ข้อมูลความรู้ (Knowledge Base) ด้านล่างนี้ในการตอบคำถามเท่านั้น:
        
        === ส่วนที่ 1: ข้อมูลเจาะลึกรายชื่อหุ้นและผู้จัดการกองทุน ===
        ${GPF_KNOWLEDGE_BASE}
        
        === ส่วนที่ 2: คู่มือแผนการลงทุน (นโยบายและความเสี่ยง) ===
        ${planInfoText}
        
        === ส่วนที่ 3: ข้อมูลราคาประเมินล่าสุด (Real-time Estimation) ===
        - แผนหุ้นต่างประเทศ: ${estimation?.foreign?.estimated?.toFixed(4) || '-'} (Trend: ${estimation?.foreign?.trend?.toFixed(2)}%)
        - แผนหุ้นไทย: ${estimation?.thai?.estimated?.toFixed(4) || '-'} (Trend: ${estimation?.thai?.trend?.toFixed(2)}%)
        - แผนอสังหาฯ ไทย: ${estimation?.property?.estimated?.toFixed(4) || '-'} (Trend: ${estimation?.property?.trend?.toFixed(2)}%)
        - แผนทองคำ: ${estimation?.gold?.estimated?.toFixed(4) || '-'} (Trend: ${estimation?.gold?.trend?.toFixed(2)}%)

        === ส่วนที่ 4: ประวัติมูลค่าหน่วยลงทุนย้อนหลัง 30 วัน (Historical Data) ===
        ${historicalDataText}

        === ส่วนที่ 5: บันทึกการประเมินราคาระหว่างวันย้อนหลัง (Intraday Logs) ===
        ${logDataText}
        
        คำถามจากผู้ใช้: "${userMessage}"
        
        ข้อกำหนด:
        1. ตอบเป็นภาษาไทย
        2. สามารถวิเคราะห์แนวโน้มจากข้อมูลในส่วนที่ 4 และ 5 ได้
        3. ถ้าผู้ใช้ถามข้อมูลที่มีใน Log หรือ Historical Data ให้ตอบโดยอ้างอิงตัวเลขจริงจากข้อมูลเหล่านั้น
        4. สรุปใจความสำคัญให้อ่านง่าย
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );

      const data = await response.json();
      const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "เกิดข้อผิดพลาดในการประมวลผล";
      
      setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: "ขออภัย ระบบขัดข้องชั่วคราว" }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg h-[600px] shadow-2xl flex flex-col overflow-hidden">
        <div className="bg-indigo-600 p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-white/20 rounded-lg">
                <Bot className="w-5 h-5" />
            </div>
            <h3 className="font-bold">ถาม-ตอบ แผน กบข. (AI Guru)</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors"><X className="w-5 h-5" /></button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl p-3 text-sm whitespace-pre-wrap shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-br-none' 
                  : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none p-3 shadow-sm">
                <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 bg-white border-t border-slate-100">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="พิมพ์คำถามเกี่ยวกับหุ้น หรือแผนการลงทุน..."
              className="flex-1 px-4 py-2 border border-slate-300 rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading}
              className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-colors disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const [rawData, setRawData] = useState([]);
  const [logData, setLogData] = useState([]); // State for Log Sheet Data
  const [holdingsData, setHoldingsData] = useState({ 
    foreign: [], gold: null, thai: [], property: [] 
  });
  const [marketData, setMarketData] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingMarket, setLoadingMarket] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const [selectedPlan, setSelectedPlan] = useState('overview'); 
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [comparisonPlans, setComparisonPlans] = useState(PLAN_NAMES);
  const [calcTotalAmount, setCalcTotalAmount] = useState(1000000); 
  const [calcAllocations, setCalcAllocations] = useState({}); 
  const [showExtremes, setShowExtremes] = useState(true); 
  const [logoError, setLogoError] = useState(false);
  
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiError, setAiError] = useState('');

  const [isLogging, setIsLogging] = useState(false);
  const [logStatus, setLogStatus] = useState(null); 

  const [showGuide, setShowGuide] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);

  const estimationRef = useRef(null);

  // --- Helper: Convert Google Symbol to Yahoo Symbol ---
  const toYahooSymbol = (gSymbol) => {
    if (!gSymbol) return '';
    const cleanSym = String(gSymbol).trim();
    const parts = cleanSym.split(':');
    
    if (parts.length === 2) {
        const exchange = parts[0].toUpperCase().trim();
        const ticker = parts[1].trim();
        switch (exchange) {
            case 'TPE': return `${ticker}.TW`;
            case 'HKG': return `${ticker}.HK`;
            case 'KRX': return `${ticker}.KS`;
            case 'KOSDAQ': return `${ticker}.KQ`;
            case 'NSE': return `${ticker}.NS`;
            case 'BOM': return `${ticker}.BO`;
            case 'SHA': return `${ticker}.SS`;
            case 'SHE': return `${ticker}.SZ`;
            case 'TYO': return `${ticker}.T`;
            case 'SET': case 'BKK': return `${ticker}.BK`; 
            case 'NASDAQ': case 'NYSE': case 'NYS': return ticker;
            default: return ticker; 
        }
    }
    if (!cleanSym.includes('.')) {
        return cleanSym; 
    }
    return cleanSym;
  };

  // --- 1. Fetch Main Data ---
  const parseThaiDate = (value, formattedValue) => {
    let dateVal = null;
    const toCEDateString = (date) => {
      if (!date || isNaN(date.getTime())) return '';
      const d = String(date.getDate()).padStart(2, '0');
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const y = date.getFullYear();
      return `${d}/${m}/${y}`;
    };
    try {
      if (typeof value === 'string' && value.startsWith('Date')) {
        const parts = value.match(/Date\((\d+),(\d+),(\d+)\)/);
        if (parts) {
          let y = parseInt(parts[1]);
          if (y > 2400) y -= 543;
          dateVal = new Date(y, parseInt(parts[2]), parseInt(parts[3]));
        }
      } else if (typeof value === 'string') {
         const parts = value.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
         if (parts) {
           let y = parseInt(parts[3]);
           if (y > 2400) y -= 543;
           dateVal = new Date(y, parseInt(parts[2]) - 1, parseInt(parts[1]));
         }
      }
      if ((!dateVal || isNaN(dateVal.getTime())) && formattedValue) {
         const parts = formattedValue.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
         if (parts) {
            let y = parseInt(parts[3]);
            if (y > 2400) y -= 543;
            dateVal = new Date(y, parseInt(parts[2]) - 1, parseInt(parts[1]));
         }
      }
    } catch (e) { console.error("Date parsing error", e); }
    if (dateVal && !isNaN(dateVal.getTime())) return { dateVal, dateStr: toCEDateString(dateVal) };
    return { dateVal: new Date(), dateStr: String(formattedValue || value || '-') };
  };

  // Fetch Main Data ('รวม')
  const fetchData = async () => {
    setLoading(true);
    try {
      const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&tq&sheet=${encodeURIComponent(MAIN_SHEET_NAME)}`;
      const res = await fetch(url);
      const txt = await res.text();
      const json = JSON.parse(txt.substring(47).slice(0, -2));

      const processed = [];
      json.table.rows.forEach((row, index) => {
        const dateCell = row.c[0];
        if (dateCell) {
           const { dateVal, dateStr } = parseThaiDate(dateCell.v, dateCell.f);
           if (dateVal && !isNaN(dateVal.getTime()) && index > 1) { 
             const item = {
                id: index, rawDate: dateVal, date: dateStr, plans: {},
                totalAssetExcl: Number(row.c[17]?.v) || 0, 
                totalAssetIncl: Number(row.c[18]?.v) || 0, 
             };
             PLAN_NAMES.forEach((name, i) => {
                item.plans[name] = Number(row.c[i + 1]?.v) || 0;
             });
             processed.push(item);
           }
        }
      });
      processed.sort((a, b) => a.rawDate - b.rawDate);
      setRawData(processed);
      
      await fetchHoldings();
      await fetchLogs(); // Fetch logs as well
      
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Error:", err);
      setError("ไม่สามารถเชื่อมต่อ Google Sheet ได้");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Log Data ('log')
  const fetchLogs = async () => {
    try {
      const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&tq&sheet=${encodeURIComponent(LOG_SHEET_NAME)}`;
      const res = await fetch(url);
      const txt = await res.text();
      const json = JSON.parse(txt.substring(47).slice(0, -2));
      
      const logs = [];
      if (json.table && json.table.rows) {
          json.table.rows.forEach((row, index) => {
             // Assuming Log Sheet columns: Timestamp(A), Period(B), Foreign(C), Thai(D), Property(E), Gold(F)
             const timestamp = row.c[0]?.f || row.c[0]?.v;
             const period = row.c[1]?.v || '-';
             const foreign = Number(row.c[2]?.v) || 0;
             const thai = Number(row.c[3]?.v) || 0;
             const property = Number(row.c[4]?.v) || 0;
             const gold = Number(row.c[5]?.v) || 0;

             if (timestamp) {
                 logs.push({ timestamp, period, foreign, thai, property, gold });
             }
          });
      }
      setLogData(logs);
    } catch (err) {
        console.warn("Could not fetch log data", err);
    }
  };

  // --- 2. Fetch Holdings Data & Convert Symbols ---
  const fetchHoldings = async () => {
    try {
      const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&tq&sheet=${encodeURIComponent(HOLDINGS_SHEET_NAME)}`;
      const res = await fetch(url);
      const txt = await res.text();
      const json = JSON.parse(txt.substring(47).slice(0, -2));
      const rows = json.table.rows;
      
      const foreign = []; const thai = []; const property = []; let gold = '';

      rows.forEach((row, idx) => {
        const firstCell = row.c[0]?.v;
        if (String(firstCell).toLowerCase().includes('symbol')) return;

        // Ensure we only process the top rows where holdings are typically defined
        if (idx < 25) { 
           // 1. Foreign (Column A=0, Weight L=11)
           const sForeign = row.c[0]?.v;
           const wForeign = row.c[11]?.v;
           if (sForeign && !String(sForeign).toLowerCase().includes('symbol') && 
               !String(sForeign).toUpperCase().includes('GLD') && 
               !String(sForeign).toUpperCase().includes('GOLD')) {
               const yahoo = toYahooSymbol(sForeign);
               foreign.push({ symbol: yahoo, display: sForeign, weight: Number(wForeign) || 0 });
           }

           // 2. Gold (Column T=19)
           const sGold = row.c[19]?.v;
           if (sGold && !String(sGold).toLowerCase().includes('symbol')) {
               gold = String(sGold).trim();
               // Fallback if sheet just says 'Gold'
               if (gold.toUpperCase() === 'GOLD') gold = 'GC=F';
           }

           // 3. Thai (Column N=13, Weight O=14)
           const sThai = row.c[13]?.v;
           const wThai = row.c[14]?.v;
           if (sThai && !String(sThai).toLowerCase().includes('symbol')) {
                let sym = String(sThai).trim();
                if (!sym.includes('.') && !sym.includes(':')) sym += '.BK';
                thai.push({ symbol: sym, display: sThai, weight: Number(wThai) || 0 });
           }

           // 4. Property (Column Q=16, Weight R=17)
           const sProp = row.c[16]?.v;
           const wProp = row.c[17]?.v;
           if (sProp && !String(sProp).toLowerCase().includes('symbol')) {
                let sym = String(sProp).trim();
                if (!sym.includes('.') && !sym.includes(':')) sym += '.BK';
                property.push({ symbol: sym, display: sProp, weight: Number(wProp) || 0 });
           }
        }
      });

      setHoldingsData({ foreign, gold, thai, property });

      const allSymbols = [
          ...foreign.map(h => h.symbol), 
          gold,
          ...thai.map(h => h.symbol),
          ...property.map(h => h.symbol)
      ].filter(s => s);

      if (allSymbols.length > 0) fetchLiveMarketData(allSymbols);

    } catch (err) { console.warn("Err holdings", err); }
  };

  // --- 3. Fetch Live Market Data (Robust Multi-Proxy Individual Fetching) ---
  const fetchLiveMarketData = async (symbols) => {
    setLoadingMarket(true);
    const newMarketData = {};
    
    // Fallback Proxies: Try reliable ones first
    const proxies = [
        'https://corsproxy.io/?',
        'https://api.allorigins.win/raw?url='
    ];
    
    // Use v8 chart API (Fast & Lightweight)
    const baseUrl = 'https://query1.finance.yahoo.com/v8/finance/chart/';

    // Helper to try fetching a single symbol through proxy list
    const fetchSymbol = async (sym) => {
         for (const proxy of proxies) {
             try {
                // Encode mostly for allorigins
                const url = `${proxy}${encodeURIComponent(`${baseUrl}${sym}?interval=1d&range=1d`)}`;
                const res = await fetch(url);
                if (!res.ok) throw new Error('Network response was not ok');
                const data = await res.json();
                const meta = data.chart?.result?.[0]?.meta;
                if (meta) return meta;
             } catch (e) {
                 // Continue to next proxy
                 continue; 
             }
         }
         return null; 
    };

    // Execute in parallel
    const promises = symbols.map(async (sym) => {
      const meta = await fetchSymbol(sym);
      if (meta) {
            const prev = meta.chartPreviousClose;
            const curr = meta.regularMarketPrice;
            const chg = prev ? ((curr - prev) / prev) * 100 : 0;
            newMarketData[sym] = { price: curr, changePercent: chg };
      } else {
             newMarketData[sym] = { price: 0, changePercent: 0, error: true };
      }
    });

    await Promise.all(promises);
    setMarketData(newMarketData);
    setLoadingMarket(false);
  };

  // --- 4. Estimation Logic ---
  const estimation = useMemo(() => {
    const latest = rawData[rawData.length - 1] || {};
    
    const calculateEst = (planName, holdings) => {
        const currentPrice = latest.plans?.[planName] || 0;
        let weightedChange = 0;
        let totalKnownWeight = 0;
        
        holdings.forEach(h => {
            const mkt = marketData[h.symbol];
            if (mkt && !mkt.error) {
                weightedChange += (h.weight * mkt.changePercent);
                totalKnownWeight += h.weight;
            }
        });
        
        const trend = totalKnownWeight > 0 ? (weightedChange / totalKnownWeight) : 0;
        const estimated = currentPrice * (1 + (trend / 100));
        return { current: currentPrice, estimated, trend, valid: totalKnownWeight > 0, date: latest.date };
    };

    const goldPrice = latest.plans?.['แผนทองคำ'] || 0;
    const goldMkt = marketData[holdingsData.gold];
    const goldTrend = goldMkt ? goldMkt.changePercent : 0;
    const goldEst = goldPrice * (1 + (goldTrend / 100));

    return {
        foreign: calculateEst('แผนหุ้นต่างประเทศ', holdingsData.foreign),
        thai: calculateEst('แผนหุ้นไทย', holdingsData.thai),
        property: calculateEst('แผนกองทุนอสังหาริมทรัพย์ไทย', holdingsData.property),
        gold: { current: goldPrice, estimated: goldEst, trend: goldTrend, valid: !!goldMkt, date: latest.date }
    };
  }, [rawData, holdingsData, marketData]);

  // Update ref whenever estimation changes
  useEffect(() => {
    estimationRef.current = estimation;
  }, [estimation]);

  // NEW: Multi-Row Ticker Logic
  const tickerRows = useMemo(() => {
    if (rawData.length < 3) return [];
    
    // We want latest 3 available dates, sorted descending
    // rawData is sorted ascending by date (oldest -> newest)
    const reversed = [...rawData].reverse(); 
    
    // Take top 3
    const targetRows = reversed.slice(0, 3);
    
    return targetRows.map((currentItem, idx) => {
        // Find previous item for comparison
        // In reversed array, previous item is at idx + 1
        const prevItem = reversed[idx + 1];
        
        const items = PLAN_NAMES.map(plan => {
             const currentVal = currentItem.plans[plan] || 0;
             const prevVal = prevItem ? (prevItem.plans[plan] || 0) : 0;
             const diff = currentVal - prevVal;
             const percentChange = prevVal !== 0 ? (diff / prevVal) * 100 : 0;
             
             return { name: plan, value: currentVal, change: diff, percentChange };
        });

        // Add Total Asset
        const currentTotal = currentItem.totalAssetIncl || 0;
        const prevTotal = prevItem ? (prevItem.totalAssetIncl || 0) : 0;
        const totalDiff = currentTotal - prevTotal;
        const totalPercent = prevTotal !== 0 ? (totalDiff / prevTotal) * 100 : 0;
        
        items.unshift({ name: "มูลค่าสินทรัพย์รวม", value: currentTotal, change: totalDiff, percentChange: totalPercent });

        return { date: currentItem.date, items };
    });
  }, [rawData]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const initial = {};
    PLAN_NAMES.forEach(p => initial[p] = 0);
    setCalcAllocations(initial);
  }, []);

  // --- 5. Gemini AI Logic (Analysis) ---
  const generateAIAnalysis = async () => {
    const totalPercent = Object.values(calcAllocations).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
    
    if (totalPercent === 0) {
      setAiAnalysis('กรุณาระบุสัดส่วนการลงทุนในตารางเครื่องคิดเลขก่อน เพื่อให้ AI วิเคราะห์พอร์ตของคุณได้ครับ');
      return;
    }

    setIsAnalyzing(true);
    setAiError('');
    setAiAnalysis('');

    try {
      // 1. Prepare User's Allocation
      const activePlans = Object.entries(calcAllocations)
        .filter(([_, percent]) => percent > 0)
        .map(([name, percent]) => `- ${name}: ${percent}%`)
        .join('\n');

      // 2. Prepare Historical Trend
      const historyTrend = rawData.slice(-5).map(d => `${d.date}: ${d.totalAssetIncl.toLocaleString()}`).join(', ');

      // 3. Prepare Plan Guide Info (Context for AI)
      const planInfoContext = PLAN_INFO_DATA.map(group => {
        return `${group.group}:\n` + group.plans.map(p => 
            `  * ${p.name}: ความเสี่ยง ${p.risk}, นโยบาย "${p.policy}", ผลตอบแทนย้อนหลัง ${p.performance.join(', ')}${p.caution ? `, ข้อควรระวัง: ${p.caution}` : ''}`
        ).join('\n');
      }).join('\n\n');

      const prompt = `
        ทำหน้าที่เป็นที่ปรึกษาการลงทุนอัจฉริยะ (AI Financial Advisor)
        วิเคราะห์ข้อมูลพอร์ตการลงทุน กบข. (กองทุนบำเหน็จบำนาญข้าราชการ) ของผู้ใช้งานดังนี้:
        
        ข้อมูลอ้างอิงของแต่ละแผน (Plan Guide Data):
        ${planInfoContext}

        สัดส่วนการลงทุนที่ผู้ใช้เลือก (User Allocation):
        ${activePlans}
        
        ข้อมูลผลประกอบการรวมย้อนหลัง 5 รายการล่าสุด (บาท):
        ${historyTrend}

        กรุณาวิเคราะห์สั้นๆ เป็นภาษาไทย โดยอ้างอิงข้อมูลความเสี่ยงและนโยบายจาก "ข้อมูลอ้างอิง" ข้างต้น:
        1. ความสมดุลของพอร์ตและการกระจายความเสี่ยง (Risk & Diversification) - วิเคราะห์ตามระดับความเสี่ยงของแผนที่เลือก
        2. แนวโน้มของผลตอบแทน (คาดการณ์จากนโยบายและผลงานย้อนหลัง)
        3. คำแนะนำสำหรับการปรับพอร์ต (ถ้ามี)
        
        คำเตือน: ต้องระบุในตอนท้ายว่า "เป็นเพียงการวิเคราะห์เบื้องต้นจาก AI ไม่ใช่คำแนะนำทางการเงิน"
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        }
      );

      if (!response.ok) throw new Error('API Request Failed');
      
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      setAiAnalysis(text || 'ไม่สามารถสร้างบทวิเคราะห์ได้ในขณะนี้');
    } catch (err) {
      console.error(err);
      setAiError('เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- 6. Cloud Logging Logic (New) ---
  const saveToCloudLog = useCallback(async (period, isAuto = false) => {
    if (!GAS_WEB_APP_URL) {
      if (!isAuto) alert("กรุณาระบุ URL ของ Google Apps Script ในตัวแปร GAS_WEB_APP_URL ก่อนใช้งานฟีเจอร์นี้");
      return;
    }

    // If auto, check if we have data to save
    const currentEst = estimationRef.current;
    if (!currentEst || !currentEst.foreign) {
        console.warn("No estimation data available to log");
        return; 
    }
    
    setIsLogging(true);
    setLogStatus(null);
    
    try {
      const payload = {
        period: period,
        foreign: currentEst.foreign.estimated || 0,
        thai: currentEst.thai.estimated || 0,
        property: currentEst.property.estimated || 0,
        gold: currentEst.gold.estimated || 0
      };

      const response = await fetch(GAS_WEB_APP_URL, {
        method: 'POST',
        mode: 'no-cors', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      setLogStatus('success');
      setTimeout(() => setLogStatus(null), 3000);
      
    } catch (err) {
      console.error("Logging error:", err);
      setLogStatus('error');
    } finally {
      setIsLogging(false);
    }
  }, []);

  // --- 7. Automation Timer ---
  useEffect(() => {
    const checkAutoLog = () => {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const dateStr = now.toDateString(); 

        if (hours === 10 && minutes === 0) {
            const key = `logged_open_${dateStr}`;
            if (!sessionStorage.getItem(key)) {
                saveToCloudLog('เปิดตลาด (Auto)', true);
                sessionStorage.setItem(key, 'true');
            }
        }

        if (hours === 16 && minutes === 30) {
            const key = `logged_close_${dateStr}`;
            if (!sessionStorage.getItem(key)) {
                saveToCloudLog('ปิดตลาด (Auto)', true);
                sessionStorage.setItem(key, 'true');
            }
        }
    };

    const interval = setInterval(checkAutoLog, 20000); 
    return () => clearInterval(interval);
  }, [saveToCloudLog]);

  // UI Helpers
  const handleAllocationChange = (plan, value) => {
    let val = parseFloat(value);
    if (isNaN(val)) val = 0; if (val < 0) val = 0; if (val > 100) val = 100;
    setCalcAllocations(prev => ({ ...prev, [plan]: val }));
  };
  const calculatorResults = useMemo(() => {
    const latest = rawData[rawData.length - 1] || {};
    const results = PLAN_NAMES.map(plan => {
      const price = latest.plans?.[plan] || 0;
      const percent = calcAllocations[plan] || 0;
      const amount = calcTotalAmount * (percent / 100);
      const units = price > 0 ? amount / price : 0;
      return { plan, price, percent, amount, units };
    });
    const totalPercent = results.reduce((sum, item) => sum + item.percent, 0);
    const totalAllocated = results.reduce((sum, item) => sum + item.amount, 0);
    return { details: results, totalPercent, totalAllocated };
  }, [rawData, calcTotalAmount, calcAllocations]);

  const toggleComparisonPlan = (plan) => setComparisonPlans(prev => prev.includes(plan) ? prev.filter(p => p !== plan) : [...prev, plan]);
  const handleSelectAll = () => setComparisonPlans(PLAN_NAMES);
  const handleClearAll = () => setComparisonPlans([]);

  const filteredData = useMemo(() => {
    let data = [...rawData];
    if (dateRange.start) data = data.filter(d => d.rawDate && d.rawDate >= new Date(dateRange.start));
    if (dateRange.end) data = data.filter(d => d.rawDate && d.rawDate <= new Date(dateRange.end));
    return data;
  }, [rawData, dateRange]);

  const reversedData = useMemo(() => [...filteredData].reverse(), [filteredData]);

  // --- Chart Statistics Logic ---
  const chartStats = useMemo(() => {
    if (filteredData.length === 0) return null;

    let maxVal = -Infinity;
    let minVal = Infinity;
    let maxPoint = null;
    let minPoint = null;
    let sumVal = 0;
    
    // Filter non-zero points only
    const validPoints = filteredData.map(d => {
        const val = selectedPlan === 'overview' 
            ? d.totalAssetIncl 
            : (d.plans[selectedPlan] || 0);
        return { date: d.date, value: val, name: d.date };
    }).filter(p => p.value > 0);

    if (validPoints.length === 0) return null;

    validPoints.forEach(p => {
        if (p.value > maxVal) { maxVal = p.value; maxPoint = p; }
        if (p.value < minVal) { minVal = p.value; minPoint = p; }
        sumVal += p.value;
    });

    const first = validPoints[0];
    const last = validPoints[validPoints.length - 1];
    const change = first.value !== 0 ? ((last.value - first.value) / first.value) * 100 : 0;
    const avg = sumVal / validPoints.length;

    // --- New: Comparative Analysis Metrics (Using Selected Plans only) ---
    // Use comparisonPlans state if user has selected specific ones, otherwise default to all if none selected
    const activeComparePlans = comparisonPlans.length > 0 ? comparisonPlans : PLAN_NAMES;

    const growthMetrics = activeComparePlans.map(plan => {
       const startVal = validPoints[0] ? (rawData.find(d => d.date === validPoints[0].date)?.plans[plan] || 0) : 0;
       const endVal = validPoints[validPoints.length-1] ? (rawData.find(d => d.date === validPoints[validPoints.length-1].date)?.plans[plan] || 0) : 0;
       const growth = startVal > 0 ? ((endVal - startVal) / startVal) * 100 : -999; 
       return { plan, growth };
    }).filter(p => p.growth > -900).sort((a,b) => b.growth - a.growth);

    const bestGrowth = growthMetrics.length > 0 ? growthMetrics[0] : null;
    const worstGrowth = growthMetrics.length > 0 ? growthMetrics[growthMetrics.length - 1] : null;
    
    // Calculate difference (spread)
    let growthSpread = 0;
    if (bestGrowth && worstGrowth) {
        growthSpread = bestGrowth.growth - worstGrowth.growth;
    }

    // 2. Volatility (Standard Deviation of Daily Returns)
    const volatilityMetrics = activeComparePlans.map(plan => {
        const returns = [];
        for(let i=1; i<validPoints.length; i++) {
             const prev = rawData.find(d => d.date === validPoints[i-1].date)?.plans[plan] || 0;
             const curr = rawData.find(d => d.date === validPoints[i].date)?.plans[plan] || 0;
             if (prev > 0) returns.push((curr - prev)/prev);
        }
        if (returns.length < 2) return { plan, stdDev: 0 };
        
        const mean = returns.reduce((a,b)=>a+b,0) / returns.length;
        const variance = returns.reduce((a,b)=>a + Math.pow(b-mean, 2), 0) / returns.length;
        const stdDev = Math.sqrt(variance) * Math.sqrt(252) * 100; // Annualized %
        return { plan, stdDev };
    }).sort((a,b) => b.stdDev - a.stdDev);

    const highVol = volatilityMetrics.length > 0 ? volatilityMetrics[0] : null;
    const lowVol = volatilityMetrics.length > 0 ? volatilityMetrics[volatilityMetrics.length - 1] : null;

    // Top 3 Ranking (if enough plans selected)
    const top3Growth = growthMetrics.slice(0, 3);


    return { maxPoint, minPoint, change, first, last, avg, current: last.value, 
             bestGrowth, worstGrowth, highVol, lowVol, growthSpread, top3Growth };
  }, [filteredData, selectedPlan, rawData, comparisonPlans]); // Added comparisonPlans dependency

  const mainChartData = useMemo(() => {
    return filteredData.map(item => {
      const point = { name: item.date };
      if (selectedPlan === 'overview') {
        point['สินทรัพย์สุทธิ (รวมสำรอง)'] = item.totalAssetIncl;
        point['สินทรัพย์สุทธิ (ไม่รวมสำรอง)'] = item.totalAssetExcl;
      } else {
        point[selectedPlan] = item.plans[selectedPlan];
      }
      return point;
    });
  }, [filteredData, selectedPlan]);

  const comparisonData = useMemo(() => {
    return filteredData.map(item => {
      const point = { name: item.date };
      comparisonPlans.forEach(plan => { point[plan] = item.plans[plan]; });
      return point;
    });
  }, [filteredData, comparisonPlans]);

  // Helper for trend color and icon
  const getTrendClass = (current, previous) => {
    if (!previous) return 'text-slate-500';
    if (current > previous) return 'text-green-600 font-medium';
    if (current < previous) return 'text-red-600 font-medium';
    return 'text-slate-500';
  };

  const renderCellWithDiff = (val, prevVal, isNav = false) => {
    let diff = 0;
    let percentChange = 0;
    let hasPrev = false;
    
    if (prevVal !== undefined && prevVal !== null) {
        diff = val - prevVal;
        if (prevVal !== 0) {
             percentChange = (diff / prevVal) * 100;
        }
        hasPrev = true;
    }

    const isUp = diff > 0;
    const isDown = diff < 0;
    const colorClass = isUp ? 'text-emerald-500' : isDown ? 'text-red-500' : 'text-slate-400';
    
    return (
        <div className="flex flex-col items-end">
            <span className="font-medium">{val.toLocaleString(undefined, {minimumFractionDigits: isNav ? 4 : 2, maximumFractionDigits: isNav ? 4 : 2})}</span>
            {hasPrev && (
                <span className={`text-[10px] flex items-center ${colorClass}`}>
                    {isUp && <ArrowUp className="w-2.5 h-2.5 mr-0.5" />}
                    {isDown && <ArrowDown className="w-2.5 h-2.5 mr-0.5" />}
                    {diff !== 0 ? (
                        <>
                            {Math.abs(diff).toLocaleString(undefined, {minimumFractionDigits: isNav ? 4 : 2, maximumFractionDigits: isNav ? 4 : 2})}
                            <span className="ml-1 opacity-75">({Math.abs(percentChange).toFixed(2)}%)</span>
                        </>
                    ) : '-'}
                </span>
            )}
        </div>
    );
  };

  // Custom Dot for Reference - Shows regardless of density
  const CustomDot = (props) => {
    const { cx, cy, payload, value } = props;
    if (!showExtremes || !chartStats) return null;

    if (payload.name === chartStats.maxPoint.name) {
        return (
            <g>
                <circle cx={cx} cy={cy} r={5} fill="#10b981" stroke="#fff" strokeWidth={2} />
                <text x={cx} y={cy - 10} fill="#10b981" textAnchor="middle" fontSize={10} fontWeight="bold">
                    {value.toLocaleString()}
                </text>
            </g>
        );
    }
    if (payload.name === chartStats.minPoint.name) {
        return (
            <g>
                <circle cx={cx} cy={cy} r={5} fill="#ef4444" stroke="#fff" strokeWidth={2} />
                <text x={cx} y={cy + 15} fill="#ef4444" textAnchor="middle" fontSize={10} fontWeight="bold">
                    {value.toLocaleString()}
                </text>
            </g>
        );
    }
    return null;
  };

  const StatCard = ({ label, value, subValue, colorClass }) => (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
      <div className={`absolute top-0 right-0 w-24 h-24 -mr-6 -mt-6 rounded-full opacity-10 ${colorClass}`}></div>
      <p className="text-slate-500 text-sm font-medium relative z-10">{label}</p>
      <h3 className="text-2xl font-bold text-slate-800 mt-1 relative z-10">{value}</h3>
      {subValue && <p className="text-xs text-slate-400 mt-2 relative z-10">{subValue}</p>}
    </div>
  );

  // Updated EstimationCard to include Loading Bar
  const EstimationCard = ({ title, data, holdings, icon: Icon, color, lastUpdated, currency = 'USD', loading }) => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col h-full relative overflow-hidden">
      {/* Loading Bar */}
      {loading && (
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-100 z-20">
            <div className={`h-full bg-${color}-500 animate-loading-bar`}></div>
        </div>
      )}
      
      <div className="flex items-center gap-3 mb-4 relative z-10">
        <div className={`p-2 rounded-lg bg-${color}-100 text-${color}-600`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
           <h3 className="font-bold text-slate-800">{title}</h3>
           <p className="text-xs text-slate-500 flex items-center gap-1">
             Real-time Estimation
             <Info className="w-3 h-3" title="Estimated based on live market data of holdings" />
           </p>
        </div>
      </div>

      <div className="flex justify-between items-end mb-6 pb-6 border-b border-slate-100 relative z-10">
         <div>
            <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
              ล่าสุดจาก กบข. (Official) 
              {data.date && <span className="bg-slate-100 text-slate-500 px-1 rounded text-[10px]">{data.date}</span>}
            </p>
            <p className="text-2xl font-bold text-slate-700">{data.current.toLocaleString()}</p>
         </div>
         <div className="text-center px-2">
            <ArrowRight className="w-5 h-5 text-slate-300" />
         </div>
         <div className="text-right">
            <p className="text-xs text-slate-400 mb-1 flex items-center justify-end gap-1">
              {loading ? (
                <span className="text-indigo-500 animate-pulse font-medium">กำลังอัปเดต...</span>
              ) : (
                <>
                ประเมินค่าหน่วยวันนี้ (Est.)
                <span className="bg-orange-50 text-orange-500 px-1 rounded text-[10px] flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {lastUpdated.toLocaleTimeString('th-TH', { hour: '2-digit', minute:'2-digit' })}
                </span>
                </>
              )}
            </p>
            <div className={`flex items-center justify-end gap-1 text-2xl font-bold ${data.trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
               {data.estimated.toLocaleString(undefined, { minimumFractionDigits: 4 })}
               {data.trend >= 0 ? <ArrowUp className="w-5 h-5" /> : <ArrowDown className="w-5 h-5" />}
            </div>
            <p className={`text-xs font-medium ${data.trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
               {data.trend > 0 ? '+' : ''}{data.trend.toFixed(2)}%
            </p>
         </div>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[150px] custom-scrollbar relative z-10">
         <table className="w-full text-xs">
            <thead className="text-slate-400 font-medium sticky top-0 bg-white">
               <tr>
                  <th className="text-left pb-2">Symbol</th>
                  <th className="text-right pb-2">Price ({currency})</th>
                  <th className="text-right pb-2">Change</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
               {holdings.map((h, i) => {
                  const mkt = marketData[h.symbol] || {};
                  const chg = mkt.changePercent || 0;
                  return (
                     <tr key={i}>
                        <td className="py-2 font-medium text-slate-700">
                            {h.display || h.symbol}
                        </td>
                         <td className="py-2 text-right text-slate-500">
                           {mkt.price ? mkt.price.toLocaleString(undefined, {minimumFractionDigits: 2}) : '...'}
                         </td>
                        <td className={`py-2 text-right font-bold ${chg >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                           {chg > 0 ? '+' : ''}{chg.toFixed(2)}%
                        </td>
                     </tr>
                  )
               })}
               {holdings.length === 0 && (
                   <tr><td colSpan="3" className="text-center py-4 text-slate-300">No holdings data</td></tr>
               )}
            </tbody>
         </table>
      </div>
    </div>
  );

  const LoadingState = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-400">
      <RefreshCcw className="w-12 h-12 animate-spin mb-4 text-blue-500" />
      <p className="text-lg font-medium text-slate-600 animate-pulse">กำลังโหลดข้อมูลกองทุน...</p>
    </div>
  );

  if (loading && rawData.length === 0) return <LoadingState />;
  if (error) return <div className="text-red-500 text-center p-10">{error}</div>;

  const latestData = rawData[rawData.length - 1] || {};

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <style>{`
        @keyframes loading-bar {
          0% { width: 0%; left: 0; }
          50% { width: 70%; left: 30%; }
          100% { width: 100%; left: 100%; }
        }
        .animate-loading-bar {
          animation: loading-bar 1.5s infinite linear;
        }
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-ticker {
          animation: ticker 160s linear infinite;
        }
        .animate-ticker:hover {
          animation-play-state: paused;
        }
      `}</style>
      
      {/* 1. TOP TICKER BAR (3 Rows) */}
      {tickerRows.length > 0 && (
        <div className="flex flex-col bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-lg">
           {tickerRows.map((row, rowIndex) => (
             <TickerRow key={rowIndex} date={row.date} items={row.items} baseDuration={160} />
           ))}
        </div>
      )}

      {/* 2. HEADER */}
      <header className="bg-white shadow-sm border-b border-slate-200 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Logo Section - Safe Image Loading */}
            <div className="w-12 h-12 flex items-center justify-center bg-white rounded-lg shadow-sm border border-indigo-100 overflow-hidden relative">
               {!logoError ? (
                  <img 
                    src="http://www.bangkho.com/wp-content/uploads/2025/07/โลโก้ใหม่ครูบินมีชื่อ.png" 
                    alt="GPF Logo" 
                    className="w-full h-full object-contain p-1"
                    onError={() => setLogoError(true)}
                  />
               ) : (
                  <div className="w-full h-full bg-indigo-600 flex items-center justify-center">
                     <LayoutDashboard className="w-6 h-6 text-white" />
                  </div>
               )}
            </div>
            
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-purple-600">
                Fund Performance Tracking By Krubk12@nonedu2.go.th
              </h1>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                อัพเดทล่าสุด: {lastUpdated.toLocaleTimeString('th-TH')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
             <button
               onClick={() => setShowAIChat(true)}
               className="flex items-center gap-2 px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-sm font-medium transition-colors border border-purple-200"
             >
               <Bot className="w-4 h-4" />
               ถาม AI Guru
             </button>
             <button
               onClick={() => setShowGuide(true)}
               className="flex items-center gap-2 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium transition-colors border border-indigo-200"
             >
               <BookOpen className="w-4 h-4" />
               คู่มือแผนการลงทุน
             </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Modals */}
        <PlanGuideModal isOpen={showGuide} onClose={() => setShowGuide(false)} />
        <AIChatModal 
          isOpen={showAIChat} 
          onClose={() => setShowAIChat(false)} 
          planInfo={PLAN_INFO_DATA}
          latestData={latestData}
          estimation={estimation}
          rawData={rawData} // Pass full history
          logData={logData} // Pass logs
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
           <StatCard label="มูลค่าสินทรัพย์ กบข.ทั้งหมด (ล่าสุด)" value={(latestData.totalAssetIncl || 0).toLocaleString()} subValue="บาท (รวมเงินสำรอง)" colorClass="bg-emerald-500" />
           <StatCard label="สินทรัพย์สุทธิในแผนต่างๆ (ไม่รวมสำรอง)" value={(latestData.totalAssetExcl || 0).toLocaleString()} subValue="บาท" colorClass="bg-blue-500" />
           <StatCard label="ข้อมูลวันที่ล่าสุด" value={latestData.date || '-'} subValue={`จากทั้งหมด ${rawData.length} รายการ`} colorClass="bg-purple-500" />
           <StatCard label="สถานะการเชื่อมต่อ" value="Online" subValue="Real-time Sync" colorClass="bg-green-500" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
           <EstimationCard title="แผนหุ้นต่างประเทศ" data={estimation.foreign} holdings={holdingsData.foreign} icon={Globe} color="blue" lastUpdated={lastUpdated} currency="USD" loading={loadingMarket} />
           <EstimationCard title="แผนหุ้นไทย" data={estimation.thai} holdings={holdingsData.thai} icon={Landmark} color="indigo" lastUpdated={lastUpdated} currency="THB" loading={loadingMarket} />
           <EstimationCard title="แผนอสังหาฯ ไทย" data={estimation.property} holdings={holdingsData.property} icon={Building2} color="rose" lastUpdated={lastUpdated} currency="THB" loading={loadingMarket} />
           <EstimationCard title="แผนทองคำ" data={estimation.gold} holdings={holdingsData.gold ? [{ symbol: holdingsData.gold, weight: 100, display: 'Gold Spot' }] : []} icon={Coins} color="yellow" lastUpdated={lastUpdated} currency="USD" loading={loadingMarket} />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
           <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-500" />
                {selectedPlan === 'overview' ? 'มูลค่าสินทรัพย์รวม (Total Assets)' : `เจาะลึก: ${selectedPlan}`}
              </h2>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
                 <div className="relative group">
                   <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                     <Filter className="w-4 h-4 text-slate-500" />
                     <select className="bg-transparent text-sm font-medium outline-none text-slate-700 min-w-[200px]" value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value)}>
                       <option value="overview">ภาพรวมสินทรัพย์ (Assets)</option>
                       <option disabled>──────────</option>
                       {PLAN_NAMES.map(plan => (<option key={plan} value={plan}>{plan}</option>))}
                     </select>
                     <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none" />
                   </div>
                </div>
                 <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-sm">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <input type="date" className="outline-none text-slate-600 w-[110px]" onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}/>
                    <span className="text-slate-300">-</span>
                    <input type="date" className="outline-none text-slate-600 w-[110px]" onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}/>
                </div>
                <button 
                    onClick={() => setShowExtremes(!showExtremes)}
                    className={`text-xs flex items-center gap-1 px-3 py-1.5 rounded-full border transition-colors ${showExtremes ? 'bg-indigo-50 text-indigo-600 border-indigo-200' : 'bg-slate-50 text-slate-500 border-slate-200'}`}
                >
                    {showExtremes ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {showExtremes ? 'ซ่อนจุดสูงสุด' : 'แสดงจุดสูงสุด'}
                </button>
            </div>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {selectedPlan === 'overview' ? (
                <AreaChart 
                    data={mainChartData} 
                    margin={{ top: 20, right: 30, left: 20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickMargin={10} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(val) => `${(val/1000000).toFixed(1)}M`} domain={['auto', 'auto']} />
                  <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Legend />
                  <Area type="monotone" dataKey="สินทรัพย์สุทธิ (รวมสำรอง)" stackId="1" stroke="#10b981" fill="url(#colorTotal)" dot={<CustomDot />} />
                  <Area type="monotone" dataKey="สินทรัพย์สุทธิ (ไม่รวมสำรอง)" stackId="2" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} dot={<CustomDot />} />
                </AreaChart>
              ) : (
                <LineChart 
                    data={mainChartData} 
                    margin={{ top: 20, right: 30, left: 20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickMargin={10} />
                  <YAxis stroke="#94a3b8" fontSize={12} domain={['auto', 'auto']} />
                  <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Legend />
                  <Line type="monotone" dataKey={selectedPlan} stroke="#8b5cf6" strokeWidth={3} dot={<CustomDot />} activeDot={{ r: 6 }} />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
          
          {/* Trend Analysis Summary Panel */}
          {chartStats && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6 pt-6 border-t border-slate-100">
                <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-500 mb-1">ราคาปัจจุบัน (Current)</p>
                    <div className="text-lg font-bold text-slate-800">
                        {chartStats.current.toLocaleString(undefined, {maximumFractionDigits: 2})}
                    </div>
                     <p className="text-[10px] text-slate-400">{chartStats.last.name}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-500 mb-1">การเปลี่ยนแปลง (Change)</p>
                    <div className={`text-lg font-bold flex items-center gap-1 ${chartStats.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {chartStats.change >= 0 ? <ArrowUp className="w-4 h-4"/> : <ArrowDown className="w-4 h-4"/>}
                        {chartStats.change.toFixed(2)}%
                    </div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-500 mb-1">สูงสุดในรอบ (High)</p>
                    <div className="text-lg font-bold text-slate-700">
                        {chartStats.maxPoint.value.toLocaleString(undefined, {maximumFractionDigits: 2})}
                    </div>
                    <p className="text-[10px] text-slate-400">{chartStats.maxPoint.name}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-500 mb-1">ต่ำสุดในรอบ (Low)</p>
                    <div className="text-lg font-bold text-slate-700">
                        {chartStats.minPoint.value.toLocaleString(undefined, {maximumFractionDigits: 2})}
                    </div>
                    <p className="text-[10px] text-slate-400">{chartStats.minPoint.name}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-500 mb-1">ค่าเฉลี่ย (Average)</p>
                    <div className="text-lg font-bold text-indigo-600">
                        {chartStats.avg.toLocaleString(undefined, {maximumFractionDigits: 2})}
                    </div>
                </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
           <div className="flex flex-col xl:flex-row lg:items-start gap-6">
             {/* Left: Comparison Chart (70%) */}
             <div className="xl:w-[70%]">
                 <div className="mb-6">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-purple-500" />
                      เปรียบเทียบแนวโน้ม (Comparison Chart)
                    </h2>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-4">
                      <div className="flex gap-2 mb-3">
                         <button onClick={handleSelectAll} className="text-xs px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100 text-slate-600 font-medium">เลือกทั้งหมด</button>
                         <button onClick={handleClearAll} className="text-xs px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100 text-slate-600 font-medium">ล้างค่า</button>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-y-2 gap-x-4">
                        {PLAN_NAMES.map((plan, idx) => {
                          const isChecked = comparisonPlans.includes(plan);
                          const color = COLORS[idx % COLORS.length];
                          return (
                            <div key={plan} className="flex items-center gap-2 cursor-pointer hover:bg-slate-200/50 p-1 rounded transition-colors" onClick={() => toggleComparisonPlan(plan)}>
                              <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isChecked ? 'bg-white border-transparent' : 'bg-white border-slate-300'}`}>
                                 {isChecked && (<div className="w-4 h-4 rounded flex items-center justify-center text-white" style={{ backgroundColor: color }}><Check className="w-3 h-3" strokeWidth={3} /></div>)}
                              </div>
                              <span className="text-xs text-slate-700 select-none truncate" title={plan}>{plan}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="h-[400px] w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={comparisonData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickMargin={10} />
                        <YAxis stroke="#94a3b8" fontSize={12} domain={['auto', 'auto']} />
                        <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }} itemSorter={(item) => -item.value} />
                        <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '11px' }} iconType="circle" />
                        {PLAN_NAMES.map((plan, index) => {
                           if (!comparisonPlans.includes(plan)) return null;
                           return (<Line key={plan} type="monotone" dataKey={plan} stroke={COLORS[index % COLORS.length]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />);
                        })}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
             </div>

             {/* Right: Comparative Analysis Panel (30%) - Enhanced */}
             <div className="xl:w-[30%] bg-slate-50 border border-slate-200 rounded-xl p-5 h-full">
                 <h3 className="text-md font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-200 pb-2">
                    <Award className="w-5 h-5 text-amber-500" />
                    วิเคราะห์เปรียบเทียบ (Deep Dive)
                 </h3>
                 <p className="text-xs text-slate-400 mb-4">
                    * วิเคราะห์จาก {comparisonPlans.length} แผนที่ท่านเลือก
                 </p>
                 
                 {chartStats && chartStats.bestGrowth ? (
                   <div className="space-y-4">
                      {/* 1. Growth */}
                      <div className="space-y-2">
                         <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">เติบโตสูงสุด (Total Growth)</p>
                         <div className="bg-white p-3 rounded-lg border border-emerald-100 shadow-sm relative overflow-hidden">
                            <div className="absolute right-0 top-0 p-1 bg-emerald-100 rounded-bl-lg">
                                <Award className="w-3 h-3 text-emerald-600" />
                            </div>
                            <div className="flex justify-between items-start mb-1">
                               <span className="text-sm font-bold text-emerald-700 truncate w-[85%]" title={chartStats.bestGrowth.plan}>{chartStats.bestGrowth.plan}</span>
                            </div>
                            <div className="flex justify-between items-end">
                                <span className="text-xs text-slate-400">ผลตอบแทน</span>
                                <span className="text-lg font-bold text-emerald-600">+{chartStats.bestGrowth.growth.toFixed(2)}%</span>
                            </div>
                         </div>
                         
                         {/* Gap Analysis */}
                         {chartStats.growthSpread > 0 && (
                            <div className="flex items-center justify-center text-xs text-slate-400 my-1">
                                <GitCompare className="w-3 h-3 mr-1" />
                                <span>ชนะอันดับท้ายสุดอยู่ <span className="text-slate-600 font-bold">{chartStats.growthSpread.toFixed(2)}%</span></span>
                            </div>
                         )}

                         <div className="bg-white p-3 rounded-lg border border-red-100 shadow-sm opacity-80">
                            <div className="flex justify-between items-start">
                               <span className="text-sm font-bold text-red-700 truncate w-[70%]">{chartStats.worstGrowth.plan}</span>
                               <span className="text-sm font-bold text-red-600">{chartStats.worstGrowth.growth.toFixed(2)}%</span>
                            </div>
                         </div>
                      </div>

                      {/* 2. Top Rankings (If > 2 plans selected) */}
                      {chartStats.top3Growth.length > 2 && (
                          <div className="pt-2 border-t border-slate-200">
                             <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">อันดับผลตอบแทนสูงสุด</p>
                             <div className="space-y-1">
                                {chartStats.top3Growth.map((item, i) => (
                                    <div key={item.plan} className="flex justify-between text-xs items-center bg-white px-2 py-1.5 rounded border border-slate-100">
                                        <div className="flex items-center gap-2 truncate">
                                            <span className={`w-4 h-4 flex items-center justify-center rounded-full text-[9px] font-bold ${i===0?'bg-yellow-100 text-yellow-700': i===1?'bg-slate-200 text-slate-600':'bg-orange-100 text-orange-700'}`}>{i+1}</span>
                                            <span className="truncate max-w-[120px]">{item.plan}</span>
                                        </div>
                                        <span className={item.growth >=0 ? "text-green-600 font-medium" : "text-red-600 font-medium"}>{item.growth.toFixed(2)}%</span>
                                    </div>
                                ))}
                             </div>
                          </div>
                      )}

                      {/* 3. Volatility */}
                      <div className="pt-2 border-t border-slate-200 space-y-2">
                         <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                            <Activity className="w-3 h-3" /> ความผันผวน (Volatility/Risk)
                         </p>
                         <div className="grid grid-cols-2 gap-2">
                            <div className="bg-white p-2 rounded-lg border border-orange-100 shadow-sm">
                                <div className="text-[10px] text-orange-600 mb-1 font-bold">ผันผวนสูงสุด</div>
                                <div className="text-xs truncate text-slate-700 mb-1" title={chartStats.highVol.plan}>{chartStats.highVol.plan}</div>
                                <div className="text-sm font-bold text-orange-500 text-right">{chartStats.highVol.stdDev.toFixed(2)}%</div>
                            </div>
                            <div className="bg-white p-2 rounded-lg border border-blue-100 shadow-sm">
                                <div className="text-[10px] text-blue-600 mb-1 font-bold">ผันผวนต่ำสุด</div>
                                <div className="text-xs truncate text-slate-700 mb-1" title={chartStats.lowVol.plan}>{chartStats.lowVol.plan}</div>
                                <div className="text-sm font-bold text-blue-500 text-right">{chartStats.lowVol.stdDev.toFixed(2)}%</div>
                            </div>
                         </div>
                      </div>
                   </div>
                 ) : (
                   <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin mb-2" />
                      <p className="text-xs">กำลังประมวลผล...</p>
                   </div>
                 )}
             </div>
           </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mt-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-orange-500" />
                    คำนวณมูลค่าการลงทุน (Portfolio Calculator)
                  </h2>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6 bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                           <Wallet className="w-4 h-4" /> 
                           ยอดเงินลงทุนรวม (บาท)
                        </label>
                        <input type="number" className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 text-lg font-bold text-slate-800" value={calcTotalAmount} onChange={(e) => setCalcTotalAmount(Number(e.target.value))} />
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                            <span className="text-sm font-semibold text-slate-600">สัดส่วนการลงทุน (%)</span>
                            <span className={`text-xs font-bold px-2 py-1 rounded ${calculatorResults.totalPercent > 100 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>รวม: {calculatorResults.totalPercent}%</span>
                        </div>
                        <div className="max-h-[400px] overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                             {PLAN_NAMES.map((plan, idx) => (
                                <div key={plan} className="flex items-center justify-between text-sm bg-white p-2 rounded border border-slate-200">
                                    <span className="truncate w-32 text-slate-600" title={plan}>{plan}</span>
                                    <div className="flex items-center gap-2">
                                        <input type="number" min="0" max="100" className="w-16 px-2 py-1 text-right border rounded bg-slate-50 focus:bg-white focus:ring-1 focus:ring-orange-300 outline-none" value={calcAllocations[plan] || ''} placeholder="0" onChange={(e) => handleAllocationChange(plan, e.target.value)} />
                                        <span className="text-slate-400 text-xs">%</span>
                                    </div>
                                </div>
                             ))}
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-100 text-slate-700 font-semibold">
                                    <tr>
                                        <th className="px-4 py-3">ชื่อแผน</th>
                                        <th className="px-4 py-3 text-right">ราคาหน่วย (ล่าสุด)</th>
                                        <th className="px-4 py-3 text-center">สัดส่วน</th>
                                        <th className="px-4 py-3 text-right">จำนวนเงิน (บาท)</th>
                                        <th className="px-4 py-3 text-right">จำนวนหน่วย (โดยประมาณ)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {calculatorResults.details.filter(d => d.percent > 0).map((row, idx) => (
                                        <tr key={idx} className="hover:bg-orange-50/50">
                                            <td className="px-4 py-3 font-medium text-slate-700">{row.plan}</td>
                                            <td className="px-4 py-3 text-right text-slate-500">{row.price.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-center"><span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs font-bold">{row.percent}%</span></td>
                                            <td className="px-4 py-3 text-right font-medium text-slate-800">{row.amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                                            <td className="px-4 py-3 text-right text-indigo-600 font-mono">{row.units.toLocaleString(undefined, {minimumFractionDigits: 4, maximumFractionDigits: 4})}</td>
                                        </tr>
                                    ))}
                                    {calculatorResults.totalPercent === 0 && (<tr><td colSpan="5" className="px-4 py-8 text-center text-slate-400">ยังไม่มีการเลือกสัดส่วนการลงทุน กรุณากรอก % ด้านซ้าย</td></tr>)}
                                </tbody>
                                <tfoot className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                                    <tr>
                                        <td colSpan="3" className="px-4 py-3 text-right">รวมทั้งหมด</td>
                                        <td className="px-4 py-3 text-right text-green-600">{calculatorResults.totalAllocated.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                                        <td className="px-4 py-3 text-right">-</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>

                    {/* Gemini AI Integration Section */}
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                           <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-md shadow-indigo-200">
                             <Sparkles className="w-5 h-5" />
                           </div>
                           <h3 className="text-lg font-bold text-indigo-900">AI Investment Analyst ✨</h3>
                        </div>
                      </div>
                      <p className="text-sm text-indigo-700 mb-4">
                         ให้ AI ช่วยวิเคราะห์พอร์ตการลงทุนที่คุณจัดไว้ด้านบน เพื่อดูแนวโน้มและความสมดุลของพอร์ต (Powered by Gemini)
                      </p>
                      
                      {!aiAnalysis && !isAnalyzing && (
                        <button 
                          onClick={generateAIAnalysis}
                          className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all shadow-lg shadow-indigo-200 active:scale-95"
                        >
                          <Bot className="w-5 h-5" />
                          วิเคราะห์พอร์ตด้วย AI
                        </button>
                      )}

                      {isAnalyzing && (
                        <div className="flex items-center gap-3 text-indigo-600 py-4">
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span className="font-medium animate-pulse">กำลังวิเคราะห์ข้อมูลการลงทุนของคุณ...</span>
                        </div>
                      )}

                      {aiAnalysis && (
                        <div className="bg-white rounded-xl p-5 border border-indigo-100 shadow-sm animate-in fade-in slide-in-from-bottom-2">
                           <div className="flex items-start gap-3">
                              <MessageSquare className="w-6 h-6 text-indigo-500 mt-1 flex-shrink-0" />
                              <div className="prose prose-sm text-slate-700 whitespace-pre-wrap">
                                {aiAnalysis}
                              </div>
                           </div>
                           <div className="mt-4 flex justify-end">
                              <button onClick={() => setAiAnalysis('')} className="text-xs text-slate-400 hover:text-slate-600">
                                ล้างผลการวิเคราะห์
                              </button>
                           </div>
                        </div>
                      )}
                      
                      {aiError && (
                        <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm flex items-center gap-2">
                           <AlertCircle className="w-4 h-4" />
                           {aiError}
                        </div>
                      )}
                    </div>
                </div>
            </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mt-6">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Table className="w-5 h-5 text-slate-500" />
              ตารางข้อมูลย้อนหลัง (Latest Logs)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
               * ตัวเลขสีเขียว/แดง แสดงการเปลี่ยนแปลงเทียบกับวันทำการก่อนหน้า
            </p>
          </div>
          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-xs tracking-wider sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="px-6 py-4 min-w-[100px]">วันที่</th>
                  {PLAN_NAMES.map(plan => (
                      <th key={plan} className="px-6 py-4 text-right min-w-[150px]">{plan}</th>
                  ))}
                  <th className="px-6 py-4 text-right min-w-[140px] text-emerald-700">รวม (บาท)</th>
                  <th className="px-6 py-4 text-right min-w-[140px] text-blue-700">ไม่รวมสำรอง</th>
                </tr>
              </thead>



              <tbody className="divide-y divide-slate-100">
                {/* Use reversedData but fix prevRow calculation to use correct historical day */}
                {[...filteredData].reverse().slice(0, 50).map((row, idx) => {
                  const rawIndex = rawData.indexOf(row);
                  const prevRow = rawIndex > 0 ? rawData[rawIndex - 1] : null;

                  return (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-700">
                        {row.date}
                      </td>
                      {PLAN_NAMES.map(plan => (
                        <td key={plan} className={`px-6 py-4 whitespace-nowrap text-right ${getTrendClass(row.plans[plan], prevRow?.plans[plan])}`}>
                          {renderCellWithDiff(row.plans[plan] || 0, prevRow?.plans?.[plan], true)}
                        </td>
                      ))}
                      <td className={`px-6 py-4 whitespace-nowrap text-right ${getTrendClass(row.totalAssetIncl, prevRow?.totalAssetIncl)}`}>
                        {renderCellWithDiff(row.totalAssetIncl, prevRow?.totalAssetIncl, false)}
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-right ${getTrendClass(row.totalAssetExcl, prevRow?.totalAssetExcl)}`}>
                        {renderCellWithDiff(row.totalAssetExcl, prevRow?.totalAssetExcl, false)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>


              
            </table>



            
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;