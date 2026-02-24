import React, { useState, useEffect } from 'react';


import { 
  Moon, Sun, Users, DollarSign, Beer, Flame, Beef, 
  ShoppingCart, CheckCircle2, ChevronRight, Info, AlertTriangle, ShieldAlert,
  Smartphone, Star, ShieldCheck, ChevronDown, Zap
} from 'lucide-react';

// Tabela de Preços Médios Nacionais (Oculta do Usuário)
const GLOBAL_PRICES = {
  beefPremium: 70, 
  beefStandard: 45, 
  beefCheap: 32,   
  pork: 24,        
  sausage: 20,     
  chicken: 16,     
  beer: 4.5,       
  soda: 7,         
  charcoal: 6,     
  ice: 15,         
  sides: 15        
};


// Banco de Dados de Dicas de Preparo (Mapeado por ID da carne)
const MEAT_TIPS = {
  acem: { title: "Truque do Acém / Bananinha", text: "Corte contra a fibra em bifes grossos. Marine com suco de abacaxi por exatos 20 minutos (não passe disso). Salgue só na grelha." },
  pork: { title: "A Copa Lombo Suculenta", text: "Corte em bifes de 2 dedos. Tempere com sal, pimenta, limão e um fio de mostarda 1 hora antes. Asse no braseiro médio até dourar bem." },
  sausage: { title: "A Linguiça Perfeita", text: "Nunca fure a linguiça! Coloque inteira na grelha alta por 30 min para cozinhar por dentro. Desça para dourar e pururucar." },
  chicken: { title: "Sobrecoxa na Brasa", text: "Asse primeiro com a pele voltada para cima por 40 min na parte média. Quando estiver cozida, vire a pele para o fogo forte para ficar crocante." },
  chicken_wings: { title: "Asinha / Coração", text: "Espete os corações e tempere só com sal grosso. As asinhas precisam de braseiro médio para não queimar por fora e ficar crua por dentro." },
  premium_steak: { title: "O Ponto do Contra-filé", text: "Grelha muito quente, 4 dedos da brasa. Deixe 4 minutos de um lado, vire quando começar a minar suco na parte de cima. Mais 3 minutos e está perfeito." },
  picanha: { title: "Picanha de Rei", text: "Corte em postas grossas (3 dedos). Sele a gordura primeiro virada para o fogo, depois asse as laterais rapidamente. Sirva ao ponto para mal." },
  spicy_sausage: { title: "Linguiça Premium", text: "Por ter queijo ou pimenta, asse em braseiro médio/alto mas com muita atenção para não estourar. Não fure de jeito nenhum." },
  garlic_bread: { title: "O Pão de Alho", text: "Asse na parte mais alta e fria da churrasqueira. É o último a entrar e o primeiro a sair. Piscou, ele queima!" }
};

// FORMATADOR ROBUSTO: Evita strings com ".0" e lida perfeitamente com decimais
const formatWeight = (kg) => {
  if (kg < 1) return { qty: Math.round(kg * 1000), unit: 'g' };
  return { qty: Number(kg.toFixed(1)), unit: 'kg' };
};

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [view, setView] = useState('sales'); // 'sales' | 'login' | 'calculator' | 'results'
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Form State
  const [men, setMen] = useState(2);
  const [women, setWomen] = useState(2);
  const [kids, setKids] = useState(0);
  const [budget, setBudget] = useState(150);
  const [drinkLevel, setDrinkLevel] = useState('moderate');

  // Results State
  const [results, setResults] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});
  const [openFaq, setOpenFaq] = useState(null);

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleItem = (id) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);
    
    if (!loginEmail || loginPassword.length < 4) {
      setLoginError('Preencha os dados corretamente.');
      setIsLoggingIn(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });

      if (error) {
        throw error;
      }

      if (data.user) {
        setIsAuthenticated(true);
        setView('calculator');
      }
    } catch (error) {
      console.error(error);
      setLoginError('E-mail ou senha incorretos. Verifique os dados recebidos.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const calculateBBQ = () => {
    const totalPeople = men + women + kids;
    const adults = men + women;
    if (totalPeople === 0) return;

    const idealMeatKg = (men * 0.5) + (women * 0.4) + (kids * 0.2);
    let idealBeerCans = 0;
    if (drinkLevel === 'light') idealBeerCans = adults * 3;
    if (drinkLevel === 'moderate') idealBeerCans = adults * 5;
    if (drinkLevel === 'heavy') idealBeerCans = adults * 8;
    
    const idealSodaLiters = Math.ceil(totalPeople * 0.5);
    const idealCharcoalKg = Math.ceil(idealMeatKg * 1.5);
    const idealIceBags = Math.ceil(adults * 0.3) || 1;

    const essentialsCost = (idealCharcoalKg * GLOBAL_PRICES.charcoal) + 
                           (idealIceBags * GLOBAL_PRICES.ice) + 
                           GLOBAL_PRICES.sides;

    let availableBudget = budget - essentialsCost;
    let isSurvivalMode = false;
    let isTightBudget = false;
    let purchasingPower = 1.0; 

    if (availableBudget <= 0) {
      isSurvivalMode = true;
      purchasingPower = 0.3; 
      availableBudget = budget * 0.8; 
    }

    let meatBudget = availableBudget * 0.65;
    let drinksBudget = availableBudget * 0.35;

    const costOfIdealCheapMeat = idealMeatKg * GLOBAL_PRICES.pork; 
    
    if (meatBudget >= costOfIdealCheapMeat * 1.8) {
      isTightBudget = false;
    } else if (meatBudget >= costOfIdealCheapMeat * 0.8) {
      isTightBudget = true;
    } else {
      isSurvivalMode = true;
      purchasingPower = Math.max(0.2, meatBudget / costOfIdealCheapMeat);
    }

    const actualMeatKg = idealMeatKg * purchasingPower;
    let meatList = [];

    if (isSurvivalMode) {
      meatList = [
        { id: 'sausage', name: 'Linguiça Toscana', ...formatWeight(actualMeatKg * 0.5) },
        { id: 'chicken', name: 'Sobrecoxa de Frango', ...formatWeight(actualMeatKg * 0.3) },
        { id: 'acem', name: 'Acém ou Músculo (Bovino)', ...formatWeight(actualMeatKg * 0.2) },
      ];
    } else if (isTightBudget) {
      meatList = [
        { id: 'acem', name: 'Miolo de Acém / Bananinha', ...formatWeight(actualMeatKg * 0.4) },
        { id: 'pork', name: 'Copa Lombo (Suíno)', ...formatWeight(actualMeatKg * 0.3) },
        { id: 'sausage', name: 'Linguiça Toscana', ...formatWeight(actualMeatKg * 0.2) },
        { id: 'chicken_wings', name: 'Asinha ou Coração', ...formatWeight(actualMeatKg * 0.1) },
      ];
    } else {
      meatList = [
        { id: 'premium_steak', name: 'Contra-filé ou Fraldinha', ...formatWeight(actualMeatKg * 0.5) },
        { id: 'picanha', name: 'Picanha ou Ancho', ...formatWeight(actualMeatKg * 0.2) },
        { id: 'spicy_sausage', name: 'Linguiça Apimentada/Cuiabana', ...formatWeight(actualMeatKg * 0.2) },
        { id: 'garlic_bread', name: 'Pão de Alho / Queijo Coalho', ...formatWeight(actualMeatKg * 0.1) },
      ];
    }

    let actualBeerCans = idealBeerCans;
    const costOfIdealBeer = idealBeerCans * GLOBAL_PRICES.beer;
    
    if (drinksBudget < costOfIdealBeer && idealBeerCans > 0) {
      actualBeerCans = Math.floor(drinksBudget / GLOBAL_PRICES.beer);
      if (actualBeerCans < 0) actualBeerCans = 0;
    }

    const drinksList = [
      { id: 'd1', name: 'Cerveja (Latas 350ml)', qty: actualBeerCans, unit: 'unidades' },
      { id: 'd2', name: 'Refrigerante / Suco', qty: Math.ceil(idealSodaLiters * purchasingPower), unit: 'litros' }
    ];

    const essentialsList = [
      { id: 'e1', name: 'Carvão', qty: Math.max(2, Math.ceil(actualMeatKg * 1.5)), unit: 'kg' },
      { id: 'e2', name: 'Sal Grosso', qty: Math.max(500, Math.ceil(actualMeatKg * 0.05 * 1000)), unit: 'g' },
      { id: 'e3', name: 'Gelo (Saco 5kg)', qty: Math.ceil(idealIceBags * purchasingPower) || 1, unit: 'sacos' },
      { id: 'e4', name: 'Farofa Pronta', qty: Math.max(1, Math.ceil(totalPeople * 0.05)), unit: 'pcts' },
    ];

    setResults({
      isTightBudget,
      isSurvivalMode,
      actualMeatKg,
      totalPeople,
      meatList,
      drinksList,
      essentialsList,
      estimatedCost: budget 
    });
    
    setCheckedItems({});
    setView('results');
  };

  const copyToWhatsApp = async () => {
    if (!results) return;
    
    let text = `🔥 *LISTA DO SALVACHURRAS* 🔥\n_Orçamento Base: R$ ${results.estimatedCost.toFixed(2)}_\n\n`;
    
    text += `🥩 *CARNES:*\n`;
    results.meatList.forEach(m => text += `[ ] ${m.qty}${m.unit} de ${m.name}\n`);
    
    text += `\n🍺 *BEBIDAS:*\n`;
    results.drinksList.forEach(d => text += `[ ] ${d.qty} ${d.unit} de ${d.name}\n`);
    
    text += `\n🔥 *ESSENCIAIS:*\n`;
    results.essentialsList.forEach(e => text += `[ ] ${e.qty} ${e.unit} de ${e.name}\n`);
    
    text += `\n💡 *SEGREDOS DE PREPARO:*\n`;
    results.meatList.forEach(m => {
      if(MEAT_TIPS[m.id]) {
        text += `👉 *${MEAT_TIPS[m.id].title}:* ${MEAT_TIPS[m.id].text}\n\n`;
      }
    });

    text += `_Gerado pelo App SalvaChurras_`;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        alert('✅ Lista e Dicas copiadas! Agora é só colar no WhatsApp.');
      } else {
        throw new Error('Clipboard API not available');
      }
    } catch (err) {
      try {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        
        textArea.focus();
        textArea.select();
        
        const successful = document.execCommand('copy');
        textArea.remove();
        
        if (successful) {
          alert('✅ Lista e Dicas copiadas! Agora é só colar no WhatsApp.');
        } else {
          alert('❌ Não foi possível copiar. Tente selecionar o texto manualmente.');
        }
      } catch (fallbackErr) {
        alert('❌ Erro de permissão do navegador ao copiar.');
      }
    }
  };

  const FAQS = [
    { q: "Isso é uma mensalidade?", a: "Não! Você paga apenas uma vez e tem acesso vitalício ao aplicativo no seu celular ou computador. Sem pegadinhas." },
    { q: "Como eu acesso o aplicativo?", a: "Após o pagamento, você recebe imediatamente no seu e-mail o link de acesso exclusivo e sua senha. Basta clicar e usar." },
    { q: "E se a carne for mais cara na minha cidade?", a: "O algoritmo usa a média nacional e faz proporções. Se a carne for muito cara aí, ele foca no orçamento que você digitou e adapta as quantidades automaticamente para não faltar dinheiro no caixa." },
    { q: "Funciona para churrascos pequenos (ex: 4 pessoas)?", a: "Sim! Funciona para um churrasco de casal até um evento de 100 pessoas. A matemática se adapta ao número de convidados que você inserir." }
  ];

  const renderLogin = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 animate-in fade-in duration-300">
      <div className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-xl border border-slate-100 dark:border-slate-700">
        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full mb-4">
            <Flame className="w-8 h-8 text-orange-600 dark:text-orange-500" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Acesse sua Conta</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Digite os dados enviados no seu e-mail após a compra.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">E-mail</label>
            <input 
              type="email" 
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">Senha</label>
            <input 
              type="password" 
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none transition-all"
              required
            />
          </div>

          {loginError && (
            <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-600 dark:text-red-400 text-center">
              {loginError}
            </div>
          )}

          <button 
            type="submit"
            disabled={isLoggingIn}
            className="w-full bg-slate-900 dark:bg-orange-600 hover:bg-slate-800 dark:hover:bg-orange-700 text-white font-bold py-4 px-6 rounded-xl flex justify-center items-center space-x-2 transition-all transform active:scale-95 shadow-lg mt-6 disabled:opacity-70"
          >
            <span>{isLoggingIn ? 'ENTRANDO...' : 'ENTRAR NO APP'}</span>
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setView('sales')}
            className="text-xs font-semibold text-orange-600 dark:text-orange-500 hover:underline"
          >
            Ainda não comprou? Conheça o SalvaChurras
          </button>
        </div>
      </div>
    </div>
  );

  const renderSalesPage = () => (
    <div className="flex flex-col items-center justify-center space-y-12 animate-in fade-in duration-500 pb-16">
      
      {/* 1. HERO SECTION */}
      <div className="text-center space-y-5 px-4 w-full max-w-2xl">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400 rounded-full text-sm font-bold mb-2">
          <Zap className="w-4 h-4" />
          <span>A Ferramenta Definitiva do Churrasqueiro</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
          Faça um Churrasco de Patrão <br className="hidden md:block"/> 
          <span className="text-orange-600 dark:text-orange-500">Sem Quebrar Seu Bolso.</span>
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300">
          O único aplicativo que cruza seu orçamento com preços de mercado para gerar a lista de compras perfeita. Esqueça o desperdício de carne e dinheiro.
        </p>
        
        <div className="pt-4">
          <button 
            onClick={() => {
              alert("AQUI ENTRA O LINK DA KIWIFY/HOTMART. O cliente paga lá, recebe a senha por e-mail, e volta aqui para fazer o Login.");
            }}
            className="w-full md:w-auto mx-auto bg-orange-600 hover:bg-orange-700 text-white font-black text-lg py-5 px-8 rounded-2xl flex justify-center items-center space-x-3 transition-all transform hover:scale-105 shadow-xl shadow-orange-600/30"
          >
            <span>ACESSAR O APLICATIVO AGORA</span>
            <ChevronRight className="w-6 h-6" />
          </button>
          <p className="text-sm font-medium text-slate-500 mt-3 flex items-center justify-center space-x-1">
            <ShieldCheck className="w-4 h-4 text-green-500" />
            <span>Acesso Vitalício por apenas R$ 29,90</span>
          </p>
        </div>
      </div>

      {/* 2. COMO FUNCIONA (Mechanism) */}
      <div className="w-full max-w-4xl px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">Como a Mágica Acontece</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { step: '1', title: 'Você diz o Orçamento', desc: 'Informe quantas pessoas vão e quanto dinheiro vocês arrecadaram. Seja honesto.' },
            { step: '2', title: 'O Algoritmo Calcula', desc: 'Nosso sistema cruza seu dinheiro com o custo médio das carnes, carvão e bebidas no Brasil.' },
            { step: '3', title: 'Lista Interativa + Dicas', desc: 'Receba a lista exata do que comprar e truques de preparo para amaciar cortes baratos na hora.' }
          ].map((item, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden">
              <div className="text-5xl font-black text-slate-100 dark:text-slate-700 absolute -right-2 -bottom-2 opacity-50">{item.step}</div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-2 relative z-10">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 relative z-10">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. PROVA SOCIAL (Testimonials) */}
      <div className="w-full max-w-4xl px-4 py-8 bg-slate-100 dark:bg-slate-900 rounded-3xl">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">Quem usa, aprova</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { name: "Thiago M.", text: "Achei que ia dar ruim com os 150 reais que a galera juntou. O app mandou eu comprar acém e ensinou o truque do abacaxi. Ninguém acreditou que não era picanha." },
            { name: "Carlos S.", text: "Finalmente parei de jogar carne fora. A lista bateu cravado com o que a gente comeu. O botão de mandar pro zap salva vidas no mercado." },
            { name: "Rafael B.", text: "Sempre comprava carvão a menos e carne a mais. App muito rápido e direto. Paguei 30 reais e já economizei 120 na primeira compra do açougue." }
          ].map((review, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex text-orange-500 mb-2">
                {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 italic mb-4">"{review.text}"</p>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">- {review.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. FAQ */}
      <div className="w-full max-w-2xl px-4">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Perguntas Frequentes</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              <button 
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex justify-between items-center p-4 text-left focus:outline-none"
              >
                <span className="font-semibold text-slate-800 dark:text-white text-sm md:text-base">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === i && (
                <div className="p-4 pt-0 text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 5. GARANTIA & CTA FINAL */}
      <div className="w-full max-w-md px-4 pt-4">
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-6 text-center mb-8">
          <ShieldCheck className="w-12 h-12 text-green-600 mx-auto mb-3" />
          <h3 className="font-bold text-lg text-green-900 dark:text-green-400 mb-2">Garantia Risco Zero</h3>
          <p className="text-sm text-green-700 dark:text-green-300">
            Você tem 7 dias para testar o SalvaChurras. Se achar que não ajudou a organizar seu evento ou se não gostar das dicas, devolvemos 100% do seu dinheiro. Sem perguntas.
          </p>
        </div>

        <button 
          onClick={() => {
            alert("AQUI ENTRA O LINK DA KIWIFY/HOTMART. O cliente paga lá, recebe a senha por e-mail, e volta aqui para fazer o Login.");
          }}
          className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-5 px-6 rounded-xl flex justify-center items-center space-x-2 transition-all transform active:scale-95 shadow-xl shadow-orange-600/20"
        >
          <span>QUERO COMPRAR AGORA - R$ 29,90</span>
        </button>
      </div>

    </div>
  );

  const renderCalculator = () => (
    <div className="w-full max-w-md mx-auto space-y-6 animate-in slide-in-from-right duration-300">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Novo Churrasco</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Preencha os dados reais</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 space-y-6">
        
        {/* Pessoas */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200 font-semibold mb-2">
            <Users className="w-5 h-5 text-orange-500" />
            <h3>Quem vai participar?</h3>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Homens</label>
              <input type="number" inputMode="numeric" min="0" value={men} onChange={(e) => setMen(Number(e.target.value))} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-center text-lg font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
            <div className="text-center">
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Mulheres</label>
              <input type="number" inputMode="numeric" min="0" value={women} onChange={(e) => setWomen(Number(e.target.value))} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-center text-lg font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
            <div className="text-center">
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Crianças</label>
              <input type="number" inputMode="numeric" min="0" value={kids} onChange={(e) => setKids(Number(e.target.value))} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-center text-lg font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none" />
            </div>
          </div>
        </div>

        {/* Orçamento */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
          <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200 font-semibold mb-2">
            <DollarSign className="w-5 h-5 text-green-500" />
            <h3>Orçamento Total (R$)</h3>
          </div>
          <p className="text-xs text-slate-500 mb-3">Seja realista, quanto vai ter na vaquinha?</p>
          <div className="relative">
            <span className="absolute left-4 top-3 text-slate-400 font-bold">R$</span>
            <input 
              type="number" 
              inputMode="numeric"
              value={budget} 
              onChange={(e) => setBudget(Number(e.target.value))} 
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 text-xl font-black text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none transition-all"
            />
          </div>
        </div>

        {/* Bebida */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
          <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200 font-semibold mb-3">
            <Beer className="w-5 h-5 text-yellow-500" />
            <h3>Nível de Sede (Álcool)</h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {['light', 'moderate', 'heavy'].map((level) => (
              <button
                key={level}
                onClick={() => setDrinkLevel(level)}
                className={`py-2 px-1 rounded-lg text-sm font-medium transition-colors border ${
                  drinkLevel === level 
                    ? 'bg-orange-100 border-orange-500 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400 dark:border-orange-500' 
                    : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400'
                }`}
              >
                {level === 'light' ? 'Leve' : level === 'moderate' ? 'Moderado' : 'Opala'}
              </button>
            ))}
          </div>
        </div>

      </div>

      <button 
        onClick={calculateBBQ}
        className="w-full bg-slate-900 dark:bg-orange-600 hover:bg-slate-800 dark:hover:bg-orange-700 text-white font-bold py-4 px-6 rounded-xl flex justify-center items-center space-x-2 transition-all transform active:scale-95 shadow-lg"
      >
        <ShoppingCart className="w-5 h-5" />
        <span>CALCULAR MATEMÁTICA</span>
      </button>
    </div>
  );

  const renderResults = () => {
    if (!results) return null;

    const renderList = (title, icon, list) => (
      <div className="mb-6 bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center space-x-2 mb-4">
          {icon}
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">{title}</h3>
        </div>
        <div className="space-y-3">
          {list.map((item) => (
            <div 
              key={item.id} 
              onClick={() => toggleItem(item.id)}
              className={`flex justify-between items-center p-3 rounded-lg border transition-all cursor-pointer ${
                checkedItems[item.id] 
                  ? 'bg-slate-50 border-slate-200 dark:bg-slate-800/50 dark:border-slate-700 opacity-60' 
                  : 'bg-white border-slate-100 hover:border-orange-300 dark:bg-slate-900 dark:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  checkedItems[item.id] ? 'bg-green-500 border-green-500' : 'border-slate-300 dark:border-slate-600'
                }`}>
                  {checkedItems[item.id] && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
                <span className={`font-medium ${checkedItems[item.id] ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>
                  {item.name}
                </span>
              </div>
              <span className="font-black text-orange-600 dark:text-orange-500">
                {item.qty} <span className="text-xs font-normal text-slate-500">{item.unit}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    );

    return (
      <div className="w-full max-w-md mx-auto space-y-4 animate-in slide-in-from-right duration-300 pb-12">
        
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setView('calculator')} className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors">
            &larr; Ajustar
          </button>
          <div className="text-right">
            <span className="text-xs text-slate-500 block">Orçamento Base</span>
            <span className="text-xl font-black text-green-600 dark:text-green-500">R$ {results.estimatedCost.toFixed(2)}</span>
          </div>
        </div>

        <button 
          onClick={copyToWhatsApp}
          className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-xl flex justify-center items-center space-x-2 transition-all mb-6 shadow-md shadow-green-500/20"
        >
          <Smartphone className="w-5 h-5" />
          <span>COPIAR LISTA PARA WHATSAPP</span>
        </button>

        {results.isSurvivalMode ? (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start space-x-3 mb-6">
            <ShieldAlert className="w-6 h-6 text-red-600 dark:text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-black text-red-800 dark:text-red-400 text-sm">ALERTA: MODO SOBREVIVÊNCIA</h4>
              <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                A matemática não mente: R$ {results.estimatedCost} para {results.totalPeople} pessoas é impossível no mundo real. 
                Reduzimos as carnes e bebidas ao extremo para caber no bolso. Vai faltar comida se a galera comer muito.
              </p>
            </div>
          </div>
        ) : results.isTightBudget ? (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 flex items-start space-x-3 mb-6">
            <AlertTriangle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm">Modo Economia Ativado</h4>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                O orçamento está no limite. Focamos em cortes de 2ª. Use a dica de preparo abaixo para surpreender.
              </p>
            </div>
          </div>
        ) : null}

        {renderList('Carnes Estimadas', <Beef className="w-5 h-5 text-red-500" />, results.meatList)}
        {renderList('Bebidas Estimadas', <Beer className="w-5 h-5 text-yellow-500" />, results.drinksList)}
        {renderList('Essenciais', <Flame className="w-5 h-5 text-orange-500" />, results.essentialsList)}

        <div className="bg-slate-900 dark:bg-black rounded-2xl p-6 shadow-xl border border-slate-800 mt-8 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 opacity-10">
            <Flame className="w-32 h-32 text-orange-500" />
          </div>
          <div className="flex items-center space-x-2 mb-4 relative z-10">
            <Info className="w-5 h-5 text-orange-500" />
            <h3 className="font-bold text-white text-lg">Modo "Engana Visita"</h3>
          </div>
          <div className="space-y-4 relative z-10">
            {results.meatList.map(meat => {
              const tip = MEAT_TIPS[meat.id];
              if (!tip) return null;
              
              return (
                <div key={meat.id} className="bg-slate-800 dark:bg-slate-900/80 rounded-lg p-4 border border-slate-700">
                  <h4 className="font-bold text-orange-400 text-sm mb-1">{tip.title}</h4>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {tip.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 font-sans selection:bg-orange-200 dark:selection:bg-orange-900">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setView('sales')}>
            <Flame className="w-6 h-6 text-orange-600 dark:text-orange-500" />
            <span className="font-black text-xl tracking-tight text-slate-900 dark:text-white">
              Salva<span className="text-orange-600 dark:text-orange-500">Churras</span>
            </span>
          </div>
          <div className="flex items-center space-x-4">
            {!isAuthenticated && view !== 'login' && (
               <button 
                 onClick={() => setView('login')}
                 className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-500 transition-colors"
               >
                 Entrar
               </button>
            )}
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400">
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>
      <main className="pt-8 md:pt-12">
        {view === 'sales' && renderSalesPage()}
        {view === 'login' && renderLogin()}
        {view === 'calculator' && renderCalculator()}
        {view === 'results' && renderResults()}
      </main>
    </div>
  );
}