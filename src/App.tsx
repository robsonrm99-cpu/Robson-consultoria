import React, { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Phone, 
  User, 
  Check, 
  CheckCheck, 
  Send, 
  Calendar, 
  Sparkles, 
  Clock, 
  Lock, 
  ShieldCheck,
  ArrowRight,
  MessageSquare,
  ChevronRight,
  Users
} from 'lucide-react';
import { LeadContact, ConsortiumAnswers, AnalysisResult } from './types';

interface Message {
  id: string;
  sender: 'robson' | 'user';
  text: string;
  timestamp: string;
}

const REALTIME_NOTIFICATIONS = [
  { name: 'Mateus S.', city: 'São Paulo - SP', action: 'acabou de simular R$ 400.000', detail: 'com lance embutido' },
  { name: 'Amanda K.', city: 'Curitiba - PR', action: 'agendou uma chamada com Robson', detail: 'para diagnóstico' },
  { name: 'Lucas F.', city: 'Belo Horizonte - MG', action: 'iniciou uma simulação de R$ 600K', detail: 'para imóvel' },
  { name: 'Gabriela M.', city: 'Brasília - DF', action: 'está simulando R$ 1.5 Milhão', detail: 'para alavancagem' },
  { name: 'Rodrigo T.', city: 'Salvador - BA', action: 'finalizou a simulação', detail: 'e foi falar com Robson' },
  { name: 'Bruna D.', city: 'Porto Alegre - RS', action: 'acabou de simular R$ 250.000', detail: 'com parcelas reduzidas' },
  { name: 'Felipe G.', city: 'Campinas - SP', action: 'iniciou simulação de R$ 800K', detail: 'pelo WhatsApp' },
  { name: 'Juliana P.', city: 'Goiânia - GO', action: 'solicitou contato de suporte e agendou', detail: 'conversa rápida' }
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [typingText, setTypingText] = useState<string>('Robson está digitando...');
  
  // Interactive Funnel State:
  // 'niche' (Nicho) | 'q1' (Credit) | 'q2' (Aporte) | 'q3' (Parcela) | 'form' | 'analyzing' | 'finished'
  const [funnelStep, setFunnelStep] = useState<string>('niche');

  // Lead Data State
  const [answers, setAnswers] = useState<ConsortiumAnswers>({
    niche: '',
    credit: '',
    initialInvestment: '',
    monthlyPayment: '',
  });

  const [contact, setContact] = useState<LeadContact>({
    name: '',
    phone: '',
    email: '', // Not required, kept for type safety
    contactMethod: 'whatsapp',
    bestTime: 'Qualquer Horário',
  });

  // Scheduling Modal
  const [showCalendarModal, setShowCalendarModal] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<string>('Amanhã');
  const [selectedTime, setSelectedTime] = useState<string>('14:00');
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);

  const greetingStartedRef = useRef(false);

  // Real-time access notifications state
  const [activeNotification, setActiveNotification] = useState<{
    name: string;
    city: string;
    action: string;
    detail: string;
  } | null>(null);

  const progressPercent = useMemo(() => {
    switch (funnelStep) {
      case 'niche': return 15;
      case 'q1': return 35;
      case 'q2': return 55;
      case 'q3': return 75;
      case 'form': return 90;
      case 'analyzing': return 97;
      case 'finished': return 100;
      default: return 0;
    }
  }, [funnelStep]);

  useEffect(() => {
    if (greetingStartedRef.current) return;
    greetingStartedRef.current = true;

    const runGreeting = async () => {
      setIsTyping(true);
      setTypingText('Robson está digitando...');
      await sleep(800);
      setIsTyping(false);
    };

    runGreeting();
  }, []);

  useEffect(() => {
    // Show first popup after 5 seconds
    const firstTimeout = setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * REALTIME_NOTIFICATIONS.length);
      setActiveNotification(REALTIME_NOTIFICATIONS[randomIndex]);
      
      setTimeout(() => {
        setActiveNotification(null);
      }, 5500);
    }, 5000);

    // Set 20 second recurring timer
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * REALTIME_NOTIFICATIONS.length);
      setActiveNotification(REALTIME_NOTIFICATIONS[randomIndex]);
      
      setTimeout(() => {
        setActiveNotification(null);
      }, 5500);
    }, 20000);

    return () => {
      clearTimeout(firstTimeout);
      clearInterval(interval);
    };
  }, []);

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  // WhatsApp autoformatting helper
  const handlePhoneChange = (val: string) => {
    const numeric = val.replace(/\D/g, '');
    let formatted = numeric;
    if (numeric.length > 0) {
      if (numeric.length <= 2) {
        formatted = `(${numeric}`;
      } else if (numeric.length <= 6) {
        formatted = `(${numeric.slice(0, 2)}) ${numeric.slice(2)}`;
      } else if (numeric.length <= 10) {
        formatted = `(${numeric.slice(0, 2)}) ${numeric.slice(2, 6)}-${numeric.slice(6)}`;
      } else {
        formatted = `(${numeric.slice(0, 2)}) ${numeric.slice(2, 7)}-${numeric.slice(7, 11)}`;
      }
    }
    setContact(prev => ({ ...prev, phone: formatted }));
  };

  // Active step prompt template - short, direct and precise
  const activeStepPrompt = useMemo(() => {
    switch (funnelStep) {
      case 'niche':
        return {
          intro: 'Olá! Sou Robson Matheus, estrategista patrimonial.',
          body: 'Selecione a **categoria de consórcio** que você deseja simular:'
        };
      case 'q1':
        return {
          intro: 'Perfeito!',
          body: `Qual o **valor aproximado do crédito** que você busca para ${answers.niche === 'Investimentos' ? 'investir' : answers.niche === 'Pesados' ? 'comprar seus pesados' : 'adquirir seu ' + answers.niche.toLowerCase()}?`
        };
      case 'q2':
        return {
          intro: 'Ótimo!',
          body: '**Quanto você tem disponível para investimento / lance hoje?**'
        };
      case 'q3':
        return {
          intro: 'Excelente!',
          body: 'Qual o valor de **parcela mensal máxima** confortável para seu orçamento?'
        };
      case 'form':
        return {
          intro: 'Simulação registrada com sucesso!',
          body: 'Insira seu **nome e WhatsApp** para liberar a consulta com o especialista:'
        };
      default:
        return { intro: '', body: '' };
    }
  }, [funnelStep, answers.niche]);

  // Step Option Select Handler
  const handleOptionSelect = async (optionValue: string) => {
    if (funnelStep === 'niche') {
      setAnswers(prev => ({ ...prev, niche: optionValue }));
      setIsTyping(true);
      setTypingText('Salvando...');
      await sleep(500);
      setIsTyping(false);
      setFunnelStep('q1');
    } else if (funnelStep === 'q1') {
      setAnswers(prev => ({ ...prev, credit: optionValue }));
      setIsTyping(true);
      setTypingText('Registrando...');
      await sleep(500);
      setIsTyping(false);
      setFunnelStep('q2');
    } else if (funnelStep === 'q2') {
      setAnswers(prev => ({ ...prev, initialInvestment: optionValue }));
      setIsTyping(true);
      setTypingText('Processando...');
      await sleep(500);
      setIsTyping(false);
      setFunnelStep('q3');
    } else if (funnelStep === 'q3') {
      setAnswers(prev => ({ ...prev, monthlyPayment: optionValue }));
      setIsTyping(true);
      setTypingText('Analisando...');
      await sleep(500);
      setIsTyping(false);
      setFunnelStep('form');
    }
  };

  // Submit Lead (Without showing detailed financial tables to keep customer curious)
  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!contact.name || contact.phone.length < 14) {
      alert("Por favor, informe seu nome e um WhatsApp válido.");
      return;
    }

    setFunnelStep('analyzing');
    setIsTyping(true);
    setTypingText('Verificando grupos disponíveis...');

    // Execute CRM proposal registration in the background without blocking the transition animation
    fetch('/api/analyze-proposal', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        niche: answers.niche,
        credit: answers.credit,
        initialInvestment: answers.initialInvestment,
        monthlyPayment: answers.monthlyPayment,
        ...contact,
        email: 'simulador@robson.zip'
      }),
    }).catch(err => {
      console.warn("Informação: Envio em background completado localmente.", err);
    });

    // Provide a beautiful, polished scanning animation transition of exactly 2.2 seconds
    await sleep(2200);
    setIsTyping(false);
    setFunnelStep('finished');
  };

  // Static options per niche / categories
  const nicheOptions = [
    { value: 'Veículo', label: '🚗 Veículo' },
    { value: 'Imóveis', label: '🏡 Imóveis' },
    { value: 'Pesados', label: '🚜 Pesados (Trator/Caminhão)' },
    { value: 'Investimentos', label: '📈 Investimentos' }
  ];

  const q1Options = [
    { value: 'Até R$ 50 mil', label: '💵 Até R$ 50 mil' },
    { value: 'Até R$ 100 mil', label: '💰 Até R$ 100 mil' },
    { value: 'Até R$ 200 mil', label: '💵 Até R$ 200 mil' },
    { value: 'R$ 200k a 500k', label: '🏡 R$ 200k a 500k' },
    { value: 'R$ 500k a 1 Milhão', label: '💎 R$ 500k a 1M' },
    { value: 'Acima de R$ 1 Milhão', label: '🏢 Acima de R$ 1M' }
  ];

  // Requested options: "até 5.000,00; de 5 a 20 mil; e acima de 21 mil"
  const q2Options = [
    { value: 'Até R$ 5.000,00', label: '💼 Até R$ 5.000,00' },
    { value: 'De R$ 5.000,00 a R$ 20.000,00', label: '📈 De R$ 5.000,00 a R$ 20.000,00' },
    { value: 'Acima de R$ 21.000,00', label: '⚡ Acima de R$ 21.000,00' }
  ];

  const q3Options = [
    { value: 'De R$ 500 a R$ 1.000 / mês', label: '📊 De R$ 500 a R$ 1.000 /mês' },
    { value: 'Até R$ 1.500 / mês', label: '📊 Até R$ 1.500 /mês' },
    { value: 'R$ 1.5k a 3k /mês', label: '📈 R$ 1.5k a 3k /mês' },
    { value: 'R$ 3k a 6k /mês', label: '✨ R$ 3k a 6k /mês' },
    { value: 'Acima de R$ 6k /mês', label: '🏛️ Acima de R$ 6k /mês' }
  ];

  // Prefilled WhatsApp URL for Robson Matheus - direct request to talk to the specialist, no PDF
  const getWhatsAppLink = () => {
    const defaultPhone = '5587988775786';
    const text = `Olá Robson! Finalizei minha simulação de consórcio para ${answers.niche} e gostaria de falar com você para agendar meu diagnóstico gratuito.

*Informações enviadas:*
- Categoria (Nicho): ${answers.niche}
- Valor do Crédito buscado: ${answers.credit}
- Opção de Investimento projetado: ${answers.initialInvestment}
- Parcela Confortável: ${answers.monthlyPayment}
- Meu Nome: ${contact.name}
- Preferência de Contato: WhatsApp (${contact.phone})

Tenho interesse em agendar a apresentação das melhores opções com taxas reduzidas!`;

    return `https://api.whatsapp.com/send?phone=${defaultPhone}&text=${encodeURIComponent(text)}`;
  };

  // Modal scheduler
  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    setBookingSuccess(true);
    setTimeout(() => {
      setShowCalendarModal(false);
      setBookingSuccess(false);
      
      const textMessage = `📅 **SOLICITAÇÃO DE AGENDA RECEBIDA!**\n\nMarquei em pré-agenda nossa conversa virtual para **${selectedDate}** às **${selectedTime}**.\n\nAguarde o link direto da confirmação no seu WhatsApp!`;
      const schedMsg: Message = {
        id: 'schedule-success-' + Date.now(),
        sender: 'user', // Adjusted to generic layout representation
        text: textMessage,
        timestamp: getCurrentTime()
      };
      setMessages(prev => [...prev, schedMsg]);
    }, 1200);
  };

  return (
    <div id="whatsapp-app-container" className="min-h-screen bg-[#F0F2F5] text-zinc-800 font-sans flex flex-col items-center justify-between relative selection:bg-emerald-500 selection:text-white">
      
      {/* Decorative WhatsApp Web header bar (Hidden/Optimized nicely to look sleek on all views) */}
      <div className="absolute top-0 left-0 right-0 h-[100px] sm:h-[130px] bg-[#00a884] z-0"></div>

      {/* Outer wrapper to center the WhatsApp simulator on desktop, fitting fully on mobile */}
      <div className="w-full max-w-lg mx-auto flex-1 flex flex-col p-2 sm:p-4 z-10">

        {/* Minimal compact profile card inspired by @Robson.zip print header */}
        <div id="advisor-compact-profile-header" className="bg-[#005c4b] text-white px-4 py-3 rounded-t-xl shadow-md flex items-center gap-3">
          {/* styled initials avatar mimicking instagram avatar gold gradient rings */}
          <div className="relative flex-shrink-0">
            <div className="w-12 h-12 rounded-full border-2 border-emerald-450 overflow-hidden bg-emerald-900 shadow-sm flex items-center justify-center">
              <img 
                src="https://res.cloudinary.com/dsevqnhts/image/upload/v1784219005/ChatGPT_Image_16_07_2026_13_08_38_gvwajy_hcikxk.png" 
                alt="Robson Matheus" 
                className="w-full h-full object-cover object-center scale-[1.3] origin-center"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute right-0 bottom-0 w-3 h-3 bg-emerald-400 rounded-full border border-white animate-pulse"></div>
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-extrabold tracking-tight truncate">Robson Matheus (@Robson.zip)</h2>
            <div className="flex flex-col text-[10px] text-emerald-100 font-light truncate">
              <span>🏢 Alavancagem Patrimonial • Consórcios estratégicos</span>
              <span>🚀 Multiplique seu patrimônio com segurança</span>
            </div>
          </div>
          
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-[10px] text-zinc-100/90 tracking-wider">ONLINE</span>
            <span className="text-[8px] bg-emerald-500/30 text-emerald-200 border border-emerald-500/20 px-1.5 py-0.5 rounded uppercase font-bold">Especialista</span>
          </div>
        </div>

        {/* Core Chat Box with beige wallpaper background */}
        <div 
          id="whatsapp-chat-box" 
          className="flex-1 flex flex-col bg-white border border-zinc-200 shadow-xl overflow-hidden relative min-h-[460px] sm:min-h-[500px]"
          style={{ backgroundColor: '#efeae2', backgroundImage: 'radial-gradient(rgba(0,0,0,0.03) 1px, transparent 1px)', backgroundSize: '16px 16px' }}
        >
          {/* Sub Header / Action Buttons inside chat view */}
          <div className="bg-[#f0f2f5] px-3 py-2.5 border-b border-zinc-200/60 flex items-center justify-between text-xs text-zinc-650 z-10">
            <span className="flex items-center gap-1.5 font-mono text-[9px] text-emerald-800 font-extrabold">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Simulador de Elite Oficial 🔒</span>
            </span>
          </div>

          {/* Stepper Progress indicators */}
          <div className="border-b border-zinc-200/40 bg-white/80 backdrop-blur-md z-10 flex flex-col">
            <div className="px-3 sm:px-4 py-1.5 flex items-center justify-between gap-1 overflow-x-auto scrollbar-none">
              {[
                { id: 'niche', num: 1, label: 'Nicho' },
                { id: 'q1', num: 2, label: 'Crédito' },
                { id: 'q2', num: 3, label: 'Aporte' },
                { id: 'q3', num: 4, label: 'Parcela' },
                { id: 'form', num: 5, label: 'Contato' }
              ].map((st, idx) => {
                const active = funnelStep === st.id;
                const passed = funnelStep === 'finished' || 
                  (funnelStep === 'q1' && idx < 1) ||
                  (funnelStep === 'q2' && idx < 2) ||
                  (funnelStep === 'q3' && idx < 3) ||
                  (funnelStep === 'form' && idx < 4) ||
                  (funnelStep === 'analyzing' && idx < 5);
                
                return (
                  <div key={st.id} className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center font-bold text-[8px] sm:text-[9px] ${active ? 'bg-emerald-600 text-white' : passed ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-200 text-zinc-500'}`}>
                      {passed ? '✓' : st.num}
                    </div>
                    <span className={`text-[8px] sm:text-[9px] font-bold ${active ? 'text-emerald-800' : 'text-zinc-500'}`}>{st.label}</span>
                    {idx < 4 && <span className="text-zinc-300 text-[8px] sm:text-[10px]">•</span>}
                  </div>
                );
              })}
            </div>
            {/* Smoothly animated horizontal progress line */}
            <div className="w-full h-1 bg-zinc-100/80 relative overflow-hidden">
              <motion.div 
                className="absolute left-0 top-0 bottom-0 bg-emerald-600 rounded-r-md"
                initial={{ width: '0%' }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
              />
            </div>
          </div>

          {/* Active Work Chat space */}
          <div className="flex-1 p-3 sm:p-4 flex flex-col justify-center space-y-3 relative overflow-hidden">
            
            {/* Show earlier responses in dimmed mode to give beautiful feedback context */}
            {funnelStep !== 'niche' && funnelStep !== 'finished' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="space-y-1 bg-white/95 border border-zinc-200 p-2.5 rounded-lg text-xs shadow-xs max-w-sm mr-auto"
              >
                <div className="text-[8px] text-emerald-800 uppercase font-mono font-bold tracking-wider mb-1">
                  Seus Dados Informados:
                </div>
                {answers.niche && (
                  <div className="flex items-center justify-between text-[11px] gap-4">
                    <span className="text-zinc-650">🎯 Categoria: <strong>{answers.niche}</strong></span>
                    {funnelStep !== 'analyzing' && (
                      <button 
                        onClick={() => {
                          setAnswers({ niche: '', credit: '', initialInvestment: '', monthlyPayment: '' });
                          setFunnelStep('niche');
                        }}
                        className="text-[9px] text-[#128C7E] font-bold hover:underline cursor-pointer"
                      >
                        Alterar
                      </button>
                    )}
                  </div>
                )}
                {answers.credit && (
                  <div className="flex items-center justify-between text-[11px] gap-4 border-t border-zinc-100 pt-0.5">
                    <span className="text-zinc-650">💰 Crédito: <strong>{answers.credit}</strong></span>
                    {funnelStep !== 'analyzing' && (
                      <button 
                        onClick={() => {
                          setAnswers(prev => ({ ...prev, credit: '', initialInvestment: '', monthlyPayment: '' }));
                          setFunnelStep('q1');
                        }}
                        className="text-[9px] text-[#128C7E] font-bold hover:underline cursor-pointer"
                      >
                        Alterar
                      </button>
                    )}
                  </div>
                )}
                {answers.initialInvestment && (
                  <div className="flex items-center justify-between text-[11px] gap-4 border-t border-zinc-100 pt-0.5">
                    <span className="text-zinc-650">🚀 Investimento: <strong>{answers.initialInvestment}</strong></span>
                    {(['q3', 'form'].includes(funnelStep)) && (
                      <button 
                        onClick={() => {
                          setAnswers(prev => ({ ...prev, initialInvestment: '', monthlyPayment: '' }));
                          setFunnelStep('q2');
                        }}
                        className="text-[9px] text-[#128C7E] font-bold hover:underline cursor-pointer"
                      >
                        Alterar
                      </button>
                    )}
                  </div>
                )}
                {answers.monthlyPayment && (
                  <div className="flex items-center justify-between text-[11px] gap-4 border-t border-zinc-100 pt-0.5">
                    <span className="text-zinc-650">📊 Parcela: <strong>{answers.monthlyPayment}</strong></span>
                    {funnelStep === 'form' && (
                      <button 
                        onClick={() => {
                          setAnswers(prev => ({ ...prev, monthlyPayment: '' }));
                          setFunnelStep('q3');
                        }}
                        className="text-[9px] text-[#128C7E] font-bold hover:underline cursor-pointer"
                      >
                        Alterar
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* Chat Body & Dialogues */}
            <AnimatePresence mode="wait">
              {isTyping ? (
                <motion.div
                  key="loader-chat"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="bg-white text-zinc-800 rounded-lg p-3 border border-zinc-200 mr-auto shadow-xs flex items-center gap-2 max-w-[200px]"
                >
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono italic">{typingText}</span>
                </motion.div>
              ) : (
                <motion.div
                  key={funnelStep}
                  initial={{ opacity: 0, scale: 0.98, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -8 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  {/* Dialogue Bubble (Simulating Whatsapp Inbound message - White) */}
                  {['niche', 'q1', 'q2', 'q3', 'form'].includes(funnelStep) && (
                    <div className="bg-white text-zinc-800 text-xs sm:text-[13px] rounded-lg rounded-tl-none p-3 border border-zinc-200 shadow-xs max-w-[90%] mr-auto space-y-1 hover:border-zinc-300 transition-colors">
                      <span className="text-[8px] text-[#128C7E] font-extrabold uppercase tracking-wide block">
                        Robson Matheus • Atendimento
                      </span>
                      {activeStepPrompt.intro && (
                        <p className="text-zinc-500 font-light text-[11px] sm:text-xs">
                          {activeStepPrompt.intro}
                        </p>
                      )}
                      <p className="text-zinc-800 font-semibold leading-relaxed whitespace-pre-line">
                        {activeStepPrompt.body.split('**').map((chunk, i) => i % 2 === 1 ? <strong key={i} className="text-emerald-700 font-bold">{chunk}</strong> : chunk)}
                      </p>
                      
                      <div className="text-right text-[8px] text-zinc-400 font-mono select-none flex items-center justify-end gap-1 mt-1">
                        <span>{getCurrentTime()}</span>
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-500" />
                      </div>
                    </div>
                  )}

                  {/* Nicho / Category Options List */}
                  {funnelStep === 'niche' && (
                    <div className="space-y-2 max-w-[90%] ml-auto">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {nicheOptions.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => handleOptionSelect(opt.value)}
                            className="bg-[#d9fdd3] hover:bg-[#cbfbc3] text-zinc-800 border border-emerald-200 rounded-lg p-2.5 text-xs text-center font-bold tracking-tight shadow-xs transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center min-h-[44px]"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Q1 Options List */}
                  {funnelStep === 'q1' && (
                    <div className="space-y-2 max-w-[90%] ml-auto">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {q1Options.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => handleOptionSelect(opt.value)}
                            className="bg-[#d9fdd3] hover:bg-[#cbfbc3] text-zinc-800 border border-emerald-200 rounded-lg p-2.5 text-xs text-center font-bold tracking-tight shadow-xs transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center min-h-[44px]"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Q2 Options List */}
                  {funnelStep === 'q2' && (
                    <div className="space-y-2 max-w-[90%] ml-auto">
                      <div className="grid grid-cols-1 gap-1.5">
                        {q2Options.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => handleOptionSelect(opt.value)}
                            className="bg-[#d9fdd3] hover:bg-[#cbfbc3] text-zinc-800 border border-emerald-200 rounded-lg p-2.5 text-xs text-center font-bold tracking-tight shadow-xs transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center min-h-[44px]"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Q3 Options List */}
                  {funnelStep === 'q3' && (
                    <div className="space-y-2 max-w-[90%] ml-auto">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {q3Options.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => handleOptionSelect(opt.value)}
                            className="bg-[#d9fdd3] hover:bg-[#cbfbc3] text-zinc-800 border border-emerald-200 rounded-lg p-2.5 text-xs text-center font-bold tracking-tight shadow-xs transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center min-h-[44px]"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Simplified CRM Form */}
                  {funnelStep === 'form' && (
                    <div className="w-full bg-white border border-zinc-200 rounded-xl p-4 shadow-md space-y-3 max-w-sm mx-auto">
                      <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                        <User className="w-4 h-4 text-emerald-700" />
                        <div>
                           <h4 className="text-[11px] font-bold text-zinc-800 uppercase tracking-wide">Dados de Atendimento 🔒</h4>
                          <p className="text-[10px] text-zinc-400">Verifique cotas e taxas oficiais de consórcio.</p>
                        </div>
                      </div>

                      <form onSubmit={handleLeadSubmit} className="space-y-3 pb-1">
                        <div className="space-y-1">
                          <label className="text-[9px] text-zinc-500 font-extrabold uppercase font-mono block">Nome Completo</label>
                          <input 
                            type="text"
                            required
                            value={contact.name}
                            onChange={(e) => setContact(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Ex: Alberto Silveira"
                            className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs placeholder-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-zinc-800"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] text-zinc-500 font-extrabold uppercase font-mono block">WhatsApp com DDD</label>
                          <input 
                            type="text"
                            required
                            value={contact.phone}
                            onChange={(e) => handlePhoneChange(e.target.value)}
                            placeholder="(11) 99999-9999"
                            className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs placeholder-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-zinc-800"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 mt-2 bg-[#25D366] hover:bg-[#20BE5A] text-white font-bold uppercase tracking-widest text-[10px] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 font-mono shadow-md"
                        >
                          <span>Confirmar Simulação</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Processing analysis animation */}
                  {funnelStep === 'analyzing' && (
                    <div className="bg-white border border-zinc-200 rounded-xl p-4 max-w-sm mx-auto w-full space-y-3 shadow-md">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-6 h-6 rounded-full border-2 border-emerald-100 border-t-[#00a884] animate-spin"></div>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-zinc-800 font-mono">Buscando Grupos Contemplados...</h4>
                          <p className="text-[10px] text-zinc-400">Varrendo Porto Seguro, Caixa e Itaú.</p>
                        </div>
                      </div>
                      
                      <div className="space-y-1 text-[9px] text-zinc-500 font-mono pt-1.5 border-t border-zinc-100">
                        <div className="flex items-center gap-1.5 text-emerald-700">
                          <Check className="w-3 h-3 text-emerald-500" />
                          <span>Cruzando opções de investimento...</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-emerald-700">
                          <Check className="w-3 h-3 text-emerald-500" />
                          <span>Calculando menores taxas estimadas...</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-zinc-400 animate-pulse">
                          <span>● Salvando dados de simulação...</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Beautiful & Highly Optimized Success Final View (No tables, charts or sliders to prevent leak) */}
                  {funnelStep === 'finished' && (
                    <div className="w-full bg-white border border-zinc-200 rounded-xl p-3.5 sm:p-5 shadow-lg space-y-4 max-w-sm mx-auto">
                      
                      {/* Ticket Header */}
                      <div className="text-center pb-2 border-b border-zinc-100">
                        <div className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-500 flex items-center justify-center text-emerald-600 mx-auto mb-1.5">
                          <CheckCheck className="w-5 h-5 animate-pulse" />
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-700 text-[8px] uppercase tracking-wider rounded font-mono font-bold">
                          Simulação Concluída! 🔒
                        </span>
                        <h3 className="text-xs text-zinc-500 mt-1 leading-normal">
                          Olá, <span className="font-bold text-zinc-800">{contact.name}</span>! Seus dados foram salvos com segurança para análise.
                        </h3>
                      </div>

                      {/* Brief parameters list to remind user their custom selection */}
                      <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 space-y-1 text-xs">
                        <span className="text-[8px] text-zinc-400 font-mono uppercase font-bold block mb-0.5">Sua Proposta Selecionada:</span>
                        <div className="flex justify-between items-center text-[11px] text-zinc-650">
                          <span>🎯 Nicho / Categoria</span>
                          <span className="font-bold text-zinc-800">{answers.niche}</span>
                        </div>
                        <div className="flex justify-between items-center text-[11px] text-zinc-650 border-t border-zinc-100 pt-1">
                          <span>💰 Crédito</span>
                          <span className="font-bold text-zinc-800">R$ {answers.credit}</span>
                        </div>
                        <div className="flex justify-between items-center text-[11px] text-zinc-650 border-t border-zinc-100 pt-1">
                          <span>🚀 Investimento projetado</span>
                          <span className="font-bold text-zinc-800">{answers.initialInvestment}</span>
                        </div>
                        <div className="flex justify-between items-center text-[11px] text-zinc-650 border-t border-zinc-100 pt-1">
                          <span>📊 Parcela ideal</span>
                          <span className="font-bold text-zinc-800">{answers.monthlyPayment}</span>
                        </div>
                      </div>

                      {/* Explicit Direct Referral Prose */}
                      <div className="text-center space-y-1.5">
                        <p className="text-[10px] text-zinc-500 leading-normal">
                          Por segurança, os planos e taxas vigentes das operadoras não são exibidos em tela aberta.
                        </p>
                        <p className="text-[11px] font-bold text-emerald-800 leading-normal">
                          Toque abaixo para falar com o especialista e ver o seu plano personalizado:
                        </p>
                      </div>

                      {/* Pulsing Core Action WhatsApp Button */}
                      <div className="space-y-2">
                        <a 
                          href={getWhatsAppLink()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 bg-gradient-to-r from-[#25D366] to-[#1EBEA5] hover:from-[#20ba5a] hover:to-[#17a58e] text-white font-extrabold uppercase tracking-wider text-[11px] rounded-lg transition-all hover:scale-[1.01] flex items-center justify-center gap-2 shadow-md shadow-emerald-200 animate-pulse text-center"
                        >
                          <MessageSquare className="w-4 h-4 text-white" />
                          <span>Falar com Robson no WhatsApp</span>
                        </a>

                        <button
                          onClick={() => setShowCalendarModal(true)}
                          className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/50 rounded-lg font-bold uppercase tracking-wider text-[9px] cursor-pointer flex items-center justify-center gap-1.5 transition-all"
                        >
                          <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Agendar Chamada Rápida (15 min)</span>
                        </button>
                      </div>

                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Compact visual cue at the bottom */}
          <div className="bg-[#f0f2f5] p-2.5 border-t border-zinc-200/50 flex flex-col items-center justify-center text-center">
            {funnelStep !== 'finished' ? (
              <span className="text-[9px] text-zinc-500 font-mono">
                Atendimento digital automatizado estruturado por Robson Matheus.
              </span>
            ) : (
              <span className="text-[9px] text-emerald-700 font-extrabold uppercase tracking-wider animate-pulse flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-500" />
                <span>Clique no botão para concluir no WhatsApp</span>
              </span>
            )}
          </div>

        </div>

        {/* Minimal Customer Trust indicators */}
        <footer className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[9px] text-zinc-400 font-mono border-t border-zinc-200/60 pt-3">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Respeito total às regras do Banco Central e LGPD.</span>
          </div>
          <div>
            <span>Estrategista: Robson Matheus • @Robson.zip</span>
          </div>
        </footer>

      </div>

      {/* COMPACT MEETING BOOKING SCHEDULE MODAL */}
      <AnimatePresence>
        {showCalendarModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm bg-white border border-zinc-200 rounded-xl p-5 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

              <div className="flex justify-between items-start pb-3 border-b border-zinc-150">
                <div>
                  <span className="text-[8px] text-emerald-800 font-mono uppercase font-bold tracking-wider">Serviço Exclusivo</span>
                  <h3 className="text-sm font-extrabold text-zinc-800 mt-0.5">Agendar Consulta VIP Individual</h3>
                </div>
                <button 
                  onClick={() => setShowCalendarModal(false)}
                  className="text-zinc-500 hover:text-zinc-800 transition-colors cursor-pointer text-[10px] font-bold bg-zinc-100 hover:bg-zinc-200 px-2 py-1 rounded-md"
                >
                  Fechar
                </button>
              </div>

              {bookingSuccess ? (
                <div className="py-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-500 flex items-center justify-center text-emerald-600 mx-auto animate-bounce">
                    <CheckCheck className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-zinc-850 font-extrabold text-xs">Reserva pré-marcada com Robson!</h4>
                    <p className="text-[11px] text-zinc-500 max-w-xs mx-auto">Pré-reserva para {selectedDate} às {selectedTime} registrada. O link será disponibilizado no contato do WhatsApp.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4 pt-3 text-xs">
                  {/* Date selection slots */}
                  <div className="space-y-1">
                    <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">1. Escolha a data de preferência</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { label: 'Hoje', val: 'Hoje' },
                        { label: 'Amanhã', val: 'Amanhã' },
                        { label: 'Próx. Útil', val: 'Segunda-feira' }
                      ].map((d) => (
                        <button
                          type="button"
                          key={d.val}
                          onClick={() => setSelectedDate(d.val)}
                          className={`py-1.5 rounded-md text-[11px] font-semibold cursor-pointer text-center border transition-all ${selectedDate === d.val ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold' : 'bg-zinc-50 border-zinc-200 text-zinc-500 hover:text-zinc-800'}`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Time slots */}
                  <div className="space-y-1">
                    <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">2. Selecione o horário</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {['09:00', '11:00', '14:00', '16:00', '17:30', '19:00', '20:30'].map((time) => (
                        <button
                          type="button"
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className={`py-1 rounded text-[11px] font-mono cursor-pointer text-center border transition-all ${selectedTime === time ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold' : 'bg-zinc-50 border-zinc-200 text-zinc-500 hover:text-zinc-800'}`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-2.5 bg-zinc-50 rounded-lg border border-zinc-150 text-[10px] text-zinc-500 leading-normal flex items-start gap-1.5">
                    <Clock className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>Ligação focada de 15 minutos para explicar as menores taxas do mercado de consórcios.</span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#25D366] hover:bg-[#20BE5A] text-white font-bold uppercase tracking-wider text-[11px] rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <span>Confirmar Pré-Reserva</span>
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Real-time floating client notifications popup */}
      <AnimatePresence>
        {activeNotification && (
          <motion.div
            initial={{ opacity: 0, x: -30, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, y: 10, scale: 0.95 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs bg-white/95 backdrop-blur-md rounded-xl p-3 shadow-xl border border-emerald-100 z-50 flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 relative">
              <Users className="w-4 h-4" />
              <div className="absolute top-0 right-0 w-2 h-2 bg-emerald-500 rounded-full border border-white animate-ping"></div>
              <div className="absolute top-0 right-0 w-2 h-2 bg-emerald-500 rounded-full border border-white"></div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] font-extrabold text-zinc-800 truncate">{activeNotification.name}</span>
                <span className="text-[8px] text-zinc-400 whitespace-nowrap font-mono">{activeNotification.city}</span>
              </div>
              <p className="text-[10px] text-zinc-655 leading-tight">
                {activeNotification.action} <span className="font-semibold text-emerald-800">{activeNotification.detail}</span>.
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="inline-block w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                <span className="text-[7px] text-emerald-600 font-mono tracking-wider font-extrabold uppercase">Atividade Recente</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
