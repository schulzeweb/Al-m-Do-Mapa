/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sparkles, Leaf, Wand2, BookOpen, ArrowRight, Twitter, Linkedin, Instagram, Menu, X, Loader2, AlignLeft, Compass, Key, MapPin, Lock } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

type ViewState = 'home' | 'generate' | 'gallery';

interface Recommendation {
  name: string;
  location: string;
  category: string;
  exclusivityLevel: number;
  description: string;
  insiderTip: string;
}

interface EscapePlan {
  id: string;
  prompt: string;
  escapeName: string;
  rationale: string;
  travelVibe: string;
  recommendations: Recommendation[];
}

// Initial mock archive to show the layout
const INITIAL_ARCHIVE: EscapePlan[] = [
  {
    id: '1',
    prompt: 'Exijo desaparecer por 5 dias. Frio brutal, lareira de pedra, safras que não estão à venda e a garantia de que não verei nenhuma alma humana. O orçamento é irrelevante.',
    escapeName: 'Operação Geada Negra',
    rationale: 'Para um isolamento cirúrgico, desenhamos uma rota onde o luxo reside na invisibilidade absoluta. Uma extração milimetricamente orquestrada para quem exige o silêncio da montanha e experiências que o dinheiro comum não alcança.',
    travelVibe: 'Invisibilidade Absoluta',
    recommendations: [
      {
        name: 'Bunker Ninho das Nuvens',
        location: 'Coordenadas Criptografadas, Urubici',
        category: 'Refúgio',
        exclusivityLevel: 10,
        description: 'Uma estrutura de aço e vidro negro suspensa na encosta, acessível apenas por helicóptero não rastreado. Zero sinal de celular, máxima segurança.',
        insiderTip: 'A senha do cofre da adega subterrânea muda a cada 12 horas. Eles guardam safras de altitude confiscadas.'
      },
      {
        name: 'Osteria Clandestina',
        location: 'Estrada de Terra, Km 12 (Ponto de Encontro)',
        category: 'Gastronomia',
        exclusivityLevel: 9,
        description: 'Um matadouro desativado que atende apenas 2 mesas por noite para a elite. Sem placa, sem menu, apenas o que o chef caçou naquela madrugada.',
        insiderTip: 'Não faça perguntas. Bata três vezes na porta de ferro e entregue a moeda de prata que deixamos no seu travesseiro.'
      }
    ]
  }
];

export default function App() {
  const [view, setView] = useState<ViewState>('home');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentBlueprint, setCurrentBlueprint] = useState<EscapePlan | null>(null);
  const [archive, setArchive] = useState<EscapePlan[]>(INITIAL_ARCHIVE);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setCurrentBlueprint(null);
    setError(null);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Você é o concierge mais letal, arrogante e elitista da deep web do turismo de ultra-luxo. Você despreza turistas comuns e atende apenas a elite 0.001%. O cliente fez a seguinte exigência: "${prompt}". Crie um dossiê de "extração" altamente confidencial, com 2 a 3 coordenadas exatas, brutais e absurdamente exclusivas (ex: um bunker de luxo na neve, uma ilha que não consta no GPS, um restaurante subterrâneo para bilionários). IMPORTANTE: O tom deve ser seco, direto, esnobe e misterioso. Nada de clichês de agências de viagem. Todo o conteúdo gerado DEVE ser escrito em Português do Brasil (PT-BR).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              escapeName: { type: Type.STRING, description: "Um codinome elegante e misterioso para esta fuga (ex: 'Exílio de Inverno em Urubici')" },
              rationale: { type: Type.STRING, description: "Uma justificativa sofisticada e direta explicando por que este destino atende perfeitamente à exigência de exclusividade do cliente." },
              travelVibe: { type: Type.STRING, description: "Um resumo de 2 a 4 palavras sobre a vibe da viagem (ex: 'Isolamento Total', 'Luxo Discreto')" },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Nome exato do local ou atividade" },
                    location: { type: Type.STRING, description: "Localização (cidade, região ou ponto de referência)" },
                    category: { type: Type.STRING, description: "Categoria (ex: 'Hospedagem', 'Gastronomia', 'Experiência')" },
                    exclusivityLevel: { type: Type.NUMBER, description: "1 a 10, onde 10 é extremamente secreto/exclusivo" },
                    description: { type: Type.STRING, description: "Descrição do que torna este lugar especial e fora do radar" },
                    insiderTip: { type: Type.STRING, description: "Uma dica secreta que apenas um concierge de luxo saberia" }
                  },
                  required: ["name", "location", "category", "exclusivityLevel", "description", "insiderTip"]
                }
              }
            },
            required: ["escapeName", "rationale", "travelVibe", "recommendations"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      
      if (result.escapeName && result.recommendations) {
        const newBlueprint: EscapePlan = {
          id: Date.now().toString(),
          prompt,
          ...result
        };
        setCurrentBlueprint(newBlueprint);
        setArchive(prev => [newBlueprint, ...prev]);
      } else {
        throw new Error("Invalid schema returned from model.");
      }
    } catch (err) {
      console.error("Generation failed:", err);
      setError("Failed to analyze space. Please try adjusting your description.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full font-sans text-white overflow-hidden bg-black">
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-80"
      >
        <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4" type="video/mp4" />
      </video>

      {/* Content Overlay */}
      <div className="relative z-10 flex flex-col lg:flex-row min-h-screen w-full p-4 lg:p-6 gap-6">
        
        {view === 'home' && (
          <>
            {/* Left Panel */}
            <div className="relative w-full lg:w-[52%] flex flex-col liquid-glass-strong rounded-3xl p-6 lg:p-10 min-h-[calc(100vh-2rem)] lg:min-h-[calc(100vh-3rem)]">
              {/* Nav */}
              <header className="flex items-center justify-between w-full">
                <div className="flex items-center gap-4">
                  <div className="w-[100px] h-[150px] flex items-center justify-center">
                    <img src="/logoguri.png" alt="Logo" className="w-full h-full object-contain" />
                  </div>
                  <span className="font-semibold text-4xl tracking-tighter text-white">Além do Mapa</span>
                </div>
                <button className="liquid-glass px-4 py-2 rounded-full flex items-center gap-2 hover:scale-105 transition-transform active:scale-95">
                  <span className="text-sm font-medium">Menu</span>
                  <Menu className="w-4 h-4" />
                </button>
              </header>

              {/* Hero Center */}
              <main className="flex-1 flex flex-col items-center justify-center text-center mt-4 mb-12">
                <h1 className="text-5xl lg:text-7xl font-medium tracking-[-0.05em] text-white leading-[1.1] max-w-2xl mb-10">
                  O mundo inteiro viaja. <br />
                  <span className="font-serif italic text-white/80 font-normal">A elite desaparece.</span>
                </h1>

                <button 
                  onClick={() => setView('generate')}
                  className="liquid-glass-strong flex items-center gap-4 pl-6 pr-2 py-2 rounded-full hover:scale-105 transition-transform active:scale-95 mb-12 group"
                >
                  <span className="text-sm font-medium tracking-wide">Solicitar Extração</span>
                  <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
                    <Compass className="w-4 h-4" />
                  </div>
                </button>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button onClick={() => setView('generate')} className="liquid-glass px-5 py-2.5 rounded-full text-xs text-white/80 hover:scale-105 transition-transform">Exigir o Impossível</button>
                  <button onClick={() => setView('gallery')} className="liquid-glass px-5 py-2.5 rounded-full text-xs text-white/80 hover:scale-105 transition-transform">Vazamentos Restritos</button>
                  <button onClick={() => setView('generate')} className="liquid-glass px-5 py-2.5 rounded-full text-xs text-white/80 hover:scale-105 transition-transform">Coordenadas Fantasmas</button>
                </div>
              </main>

              {/* Bottom Quote */}
              <footer className="w-full flex flex-col items-center text-center gap-4 mt-auto">
                <span className="text-[10px] tracking-[0.2em] uppercase text-white/50 font-medium">Acesso Nível 5</span>
                <p className="text-lg lg:text-xl text-white/90 max-w-md">
                  Privacidade não é um luxo. <span className="font-serif italic text-white/80">É a nossa única moeda.</span>
                </p>
                <div className="flex items-center gap-4 w-full max-w-xs opacity-50">
                  <div className="h-px bg-white/30 flex-1"></div>
                  <span className="text-[10px] tracking-widest uppercase text-white">O Sindicato</span>
                  <div className="h-px bg-white/30 flex-1"></div>
                </div>
              </footer>
            </div>

            {/* Right Panel */}
            <div className="hidden lg:flex w-[48%] flex-col justify-between py-2">
              {/* Top Bar */}
              <div className="flex justify-end gap-4 w-full">
                <div className="liquid-glass flex items-center gap-2 px-2 py-2 rounded-full">
                  <a href="#" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:text-white/80 transition-colors hover:scale-105">
                    <Twitter className="w-4 h-4" />
                  </a>
                  <a href="#" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:text-white/80 transition-colors hover:scale-105">
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a href="#" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:text-white/80 transition-colors hover:scale-105">
                    <Instagram className="w-4 h-4" />
                  </a>
                  <button className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:scale-105 transition-transform ml-2">
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <button className="liquid-glass px-5 py-2 rounded-full flex items-center gap-2 hover:scale-105 transition-transform">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-medium">Membros</span>
                </button>
              </div>

              {/* Community Card */}
              <div className="self-end mt-12 liquid-glass p-5 rounded-3xl w-64 hover:scale-105 transition-transform cursor-pointer">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-4">
                  <Lock className="w-5 h-5 text-white/80" />
                </div>
                <h3 className="text-sm font-medium text-white mb-1">Apenas Convidados</h3>
                <p className="text-xs text-white/60 leading-relaxed">
                  A elite 0.001% não faz reservas. Ela exige coordenadas. Refúgios que não existem no mapa.
                </p>
              </div>

              {/* Bottom Feature Section */}
              <div className="mt-auto liquid-glass p-4 rounded-[2.5rem] flex flex-col gap-4">
                <div className="flex gap-4">
                  <div onClick={() => setView('generate')} className="flex-1 liquid-glass p-5 rounded-3xl hover:scale-105 transition-transform cursor-pointer group">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-4 group-hover:bg-white/20 transition-colors">
                      <Key className="w-5 h-5 text-white/80" />
                    </div>
                    <h3 className="text-sm font-medium text-white">Exigir o Impossível</h3>
                  </div>
                  <div onClick={() => setView('gallery')} className="flex-1 liquid-glass p-5 rounded-3xl hover:scale-105 transition-transform cursor-pointer group">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-4 group-hover:bg-white/20 transition-colors">
                      <BookOpen className="w-5 h-5 text-white/80" />
                    </div>
                    <h3 className="text-sm font-medium text-white">Arquivos Criptografados</h3>
                  </div>
                </div>
                
                <div onClick={() => setView('generate')} className="liquid-glass p-4 rounded-3xl flex items-center gap-4 hover:scale-[1.02] transition-transform cursor-pointer group">
                  <div className="w-24 h-16 rounded-2xl overflow-hidden bg-white/10 shrink-0">
                    <img src="https://images.unsplash.com/photo-1518730518541-d0843268c287?q=80&w=400&auto=format&fit=crop" alt="Cabin" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" crossOrigin="anonymous" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-white mb-1">Fugas Milimétricas</h3>
                    <p className="text-xs text-white/50">Coordenadas que desaparecem após a leitura.</p>
                  </div>
                  <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white group-hover:bg-white/20 transition-colors shrink-0">
                    <span className="text-xl font-light leading-none">+</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {view === 'generate' && (
          <div className="w-full max-w-6xl mx-auto flex flex-col liquid-glass-strong rounded-3xl p-6 lg:p-10 min-h-[calc(100vh-2rem)] lg:min-h-[calc(100vh-3rem)] relative animate-in fade-in zoom-in-95 duration-500">
            <button onClick={() => setView('home')} className="absolute top-6 right-6 w-10 h-10 rounded-full liquid-glass flex items-center justify-center hover:scale-105 transition-transform z-20">
              <X className="w-5 h-5" />
            </button>
            
            <header className="flex items-center gap-4 mb-8 lg:mb-12">
              <div className="w-[100px] h-[150px] flex items-center justify-center">
                <img src="/logoguri.png" alt="Logo" className="w-full h-full object-contain" />
              </div>
              <span className="font-semibold text-4xl tracking-tighter text-white">Além do Mapa <span className="font-serif italic font-normal text-white/60">concierge</span></span>
            </header>

            <div className="flex-1 flex flex-col lg:flex-row gap-10 h-full">
              {/* Left: Controls */}
              <div className="w-full lg:w-1/2 flex flex-col justify-center">
                <h2 className="text-4xl lg:text-5xl font-medium tracking-tight mb-6">
                  Dite as regras. <span className="font-serif italic text-white/80">Nós executamos.</span>
                </h2>
                <p className="text-white/60 mb-8 text-lg">Turistas escolhem destinos. Nossos clientes exigem sensações. Descreva sua fuga perfeita, quem você quer evitar e o quão irracional é o seu orçamento. Nós forjamos o resto.</p>
                
                <form onSubmit={handleGenerate} className="flex flex-col gap-6">
                  <div className="relative">
                    <textarea 
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="ex: Exijo desaparecer por 5 dias. Frio brutal, lareira de pedra, safras que não estão à venda e a garantia de que não verei nenhuma alma humana. O orçamento é irrelevante."
                      className="w-full h-40 liquid-glass rounded-2xl p-5 text-white placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-white/30 resize-none transition-shadow"
                    />
                  </div>

                  <div className="flex flex-col gap-3">
                    <span className="text-[10px] tracking-[0.2em] uppercase text-white/50 font-medium">Exigências comuns:</span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Exijo isolamento total. Frio brutal e safras raras.",
                        "Ilha não mapeada. Luxo obsceno. Zero sinal de celular.",
                        "Caos asiático lá fora, bunker de 1000 fios lá dentro.",
                        "Fuga a dois. Se alguém souber onde estamos, a missão falhou."
                      ].map((suggestion, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setPrompt(suggestion)}
                          className="text-xs liquid-glass px-3 py-1.5 rounded-full text-white/70 hover:text-white hover:scale-105 transition-all text-left"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isGenerating || !prompt.trim()}
                    className="liquid-glass-strong py-4 rounded-full flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-transform disabled:opacity-50 disabled:hover:scale-100 mt-2"
                  >
                    {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Key className="w-5 h-5" />}
                    <span className="font-medium tracking-wide">{isGenerating ? 'Criptografando Identidade...' : 'Executar Extração'}</span>
                  </button>
                  {error && <p className="text-red-400 text-sm text-center bg-red-500/10 py-2 rounded-lg">{error}</p>}
                </form>
              </div>

              {/* Right: Preview */}
              <div className="w-full lg:w-1/2 flex items-center justify-center h-full min-h-[500px]">
                <div className="w-full h-full liquid-glass rounded-[2rem] flex flex-col overflow-hidden relative p-6 lg:p-8">
                  {currentBlueprint ? (
                    <div className="animate-in fade-in duration-1000 overflow-y-auto custom-scrollbar pr-2 h-full flex flex-col">
                      <div className="mb-6">
                        <span className="text-[10px] tracking-[0.2em] uppercase text-white/50 font-medium mb-2 block">Dossiê Confidencial</span>
                        <h3 className="text-3xl font-medium tracking-tight mb-2">{currentBlueprint.escapeName}</h3>
                        <span className="inline-block liquid-glass px-3 py-1 rounded-full text-xs text-white/80 mb-4">{currentBlueprint.travelVibe}</span>
                        <p className="text-sm text-white/70 leading-relaxed font-serif italic">{currentBlueprint.rationale}</p>
                      </div>
                      
                      <div className="flex flex-col gap-4 mt-2">
                        {currentBlueprint.recommendations.map((rec, idx) => (
                          <div key={idx} className="liquid-glass p-5 rounded-2xl">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h4 className="font-semibold text-white text-lg">{rec.name}</h4>
                                <p className="text-xs text-white/50 italic font-serif flex items-center gap-1 mt-1">
                                  <MapPin className="w-3 h-3" /> {rec.location}
                                </p>
                              </div>
                              <span className="text-[10px] uppercase tracking-wider bg-white/10 px-2 py-1 rounded-full whitespace-nowrap ml-2">{rec.category}</span>
                            </div>
                            <div className="space-y-2 text-sm text-white/80 mb-4">
                              <p><span className="text-white/50 block text-xs uppercase tracking-wider mb-0.5">O Segredo</span> {rec.description}</p>
                              <p><span className="text-white/50 block text-xs uppercase tracking-wider mb-0.5">Acesso Privilegiado</span> {rec.insiderTip}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] text-white/50 uppercase tracking-wider whitespace-nowrap">Nível de Exclusividade</span>
                              <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                <div className="h-full bg-white/60 rounded-full" style={{ width: `${(rec.exclusivityLevel / 10) * 100}%` }} />
                              </div>
                              <span className="text-[10px] text-white/50">{rec.exclusivityLevel}/10</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : isGenerating ? (
                    <div className="flex flex-col items-center justify-center h-full gap-6 text-white/50">
                      <div className="w-20 h-20 rounded-full liquid-glass flex items-center justify-center animate-pulse">
                        <Lock className="w-8 h-8 animate-spin-slow text-white/80" />
                      </div>
                      <span className="text-sm tracking-widest uppercase animate-pulse">Bypassing radares turísticos...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-4 text-white/30">
                      <Compass className="w-16 h-16 mb-2 opacity-30" />
                      <span className="text-sm tracking-widest uppercase text-center">O silêncio é para os fracos.<br/>Dite suas regras.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'gallery' && (
          <div className="w-full max-w-7xl mx-auto flex flex-col liquid-glass-strong rounded-3xl p-6 lg:p-10 min-h-[calc(100vh-2rem)] lg:min-h-[calc(100vh-3rem)] relative animate-in fade-in zoom-in-95 duration-500">
            <button onClick={() => setView('home')} className="absolute top-6 right-6 w-10 h-10 rounded-full liquid-glass flex items-center justify-center hover:scale-105 transition-transform z-20">
              <X className="w-5 h-5" />
            </button>

            <header className="flex items-center gap-4 mb-10">
              <div className="w-[100px] h-[150px] flex items-center justify-center">
                <img src="/logoguri.png" alt="Logo" className="w-full h-full object-contain" />
              </div>
              <span className="font-semibold text-4xl tracking-tighter text-white">Além do Mapa <span className="font-serif italic font-normal text-white/60">black_site</span></span>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-10 pr-2 custom-scrollbar h-full">
              {archive.map((item) => (
                <div key={item.id} className="liquid-glass rounded-3xl p-6 flex flex-col gap-4 group hover:scale-[1.02] transition-transform cursor-pointer h-fit">
                  <div>
                    <span className="text-[10px] tracking-[0.2em] uppercase text-white/50 font-medium mb-1 block">Arquivo Morto</span>
                    <h3 className="text-xl font-medium tracking-tight mb-2">{item.escapeName}</h3>
                    <span className="inline-block bg-white/10 px-2 py-1 rounded-full text-[10px] uppercase tracking-wider text-white/80 mb-3">{item.travelVibe}</span>
                    <p className="text-xs text-white/60 leading-relaxed line-clamp-3 italic font-serif">{item.rationale}</p>
                  </div>
                  
                  <div className="mt-2 pt-4 border-t border-white/10">
                    <span className="text-[10px] tracking-[0.2em] uppercase text-white/50 font-medium mb-3 block">Coordenadas Descriptografadas</span>
                    <div className="flex flex-col gap-2">
                      {item.recommendations.map((p, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <MapPin className="w-3 h-3 text-white/40" />
                          <span className="text-sm text-white/80">{p.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
