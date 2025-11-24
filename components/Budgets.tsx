
import React, { useState, useEffect } from 'react';
import { Prospect, BudgetItem, BudgetCategory } from '../types';
import { 
  analyzeBudget, 
  generateBudgetFromText, 
  searchSeinfraItems, 
  generateSeinfraBudgetFromText,
  generateBaseForBudgetFromText,
  optimizeBudgetForCompetitiveness
} from '../services/geminiService';
import { 
  Plus, FileText, Search, Save, Trash2, 
  Sparkles, Loader2, Zap, X, BookOpen, MapPin, Upload, Eye, Edit3, Briefcase, Building2, Target, CheckCircle, ArrowRight
} from 'lucide-react';

interface BudgetsProps {
  prospects: Prospect[];
  items: BudgetItem[];
  setItems: React.Dispatch<React.SetStateAction<BudgetItem[]>>;
  onAddProspect: (prospect: Prospect) => void;
  onSaveBudget: (prospectId: string) => void;
  initialProspectId: string | null;
  isGenerating: boolean;
}

const Budgets: React.FC<BudgetsProps> = ({ 
  prospects, items, setItems, onAddProspect, onSaveBudget, initialProspectId, isGenerating 
}) => {
  const [selectedProspectId, setSelectedProspectId] = useState<string | null>(initialProspectId);
  const [isCreating, setIsCreating] = useState(false);
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor');
  
  // Modals
  const [isSeinfraModalOpen, setIsSeinfraModalOpen] = useState(false);
  const [isAutoSeinfraModalOpen, setIsAutoSeinfraModalOpen] = useState(false);
  const [isBaseForModalOpen, setIsBaseForModalOpen] = useState(false);
  const [isOptimizationModalOpen, setIsOptimizationModalOpen] = useState(false);

  // Forms
  const [newProspect, setNewProspect] = useState({ name: '', client: '', address: '' });
  const [newItem, setNewItem] = useState<Partial<BudgetItem>>({ description: '', quantity: 1, unitPrice: 0, unit: 'un', category: 'Outros' });
  
  // AI & Search States
  const [aiPrompt, setAiPrompt] = useState('');
  const [seinfraQuery, setSeinfraQuery] = useState('');
  const [seinfraResults, setSeinfraResults] = useState<any[]>([]);
  const [loadingAi, setLoadingAi] = useState(false);
  const [loadingSeinfra, setLoadingSeinfra] = useState(false);
  const [analysis, setAnalysis] = useState('');
  
  // Optimization State
  const [optimizationResult, setOptimizationResult] = useState<{
      optimizedItems: { id: string, newUnitPrice: number, reasoning: string }[],
      strategicSummary: string
  } | null>(null);
  
  // Images
  const [logoImage, setLogoImage] = useState<string | null>(null);
  const [qrCodeImage, setQrCodeImage] = useState<string | null>(null);

  useEffect(() => {
    if (initialProspectId) setSelectedProspectId(initialProspectId);
  }, [initialProspectId]);
  
  // Auto select first prospect if none selected
  useEffect(() => {
      if (!selectedProspectId && prospects.length > 0) {
          setSelectedProspectId(prospects[0].id);
      }
  }, [prospects, selectedProspectId]);

  const selectedProspect = prospects.find(p => p.id === selectedProspectId);
  const currentItems = items.filter(i => i.projectId === selectedProspectId);

  const handleCreateProspect = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProspect.name && newProspect.client) {
        const p: Prospect = {
            id: Date.now().toString(),
            name: newProspect.name,
            client: newProspect.client,
            address: newProspect.address,
            date: new Date().toISOString(),
            status: 'Em Negociação'
        };
        onAddProspect(p);
        setSelectedProspectId(p.id);
        setIsCreating(false);
        setNewProspect({ name: '', client: '', address: '' });
    }
  };

  const handleAddItem = () => {
      if (!selectedProspectId) return;
      const item: BudgetItem = {
          id: Date.now().toString(),
          projectId: selectedProspectId,
          description: newItem.description || 'Novo Item',
          quantity: Number(newItem.quantity) || 1,
          unitPrice: Number(newItem.unitPrice) || 0,
          unit: newItem.unit || 'un',
          category: newItem.category as BudgetCategory,
      };
      setItems([...items, item]);
      setNewItem({ description: '', quantity: 1, unitPrice: 0, unit: 'un', category: 'Outros' });
  };
  
  const handleUpdateItem = (id: string, field: keyof BudgetItem, value: any) => {
    setItems(items.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const handleDeleteItem = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      if (window.confirm('Remover este item?')) {
          setItems(items.filter(i => i.id !== id));
      }
  };

  // Image Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'qr') => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (type === 'logo') setLogoImage(reader.result as string);
            else setQrCodeImage(reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  // AI Handlers
  const handleGenerateAi = async () => {
      if (!aiPrompt || !selectedProspectId) return;
      setLoadingAi(true);
      const generatedItems = await generateBudgetFromText(aiPrompt);
      const itemsWithId = generatedItems.map(i => ({ ...i, projectId: selectedProspectId }));
      setItems([...items, ...itemsWithId]);
      setLoadingAi(false);
      setAiPrompt('');
  };

  const handleAnalyze = async () => {
      if (currentItems.length === 0) return;
      setLoadingAi(true);
      const result = await analyzeBudget(currentItems);
      setAnalysis(result);
      setLoadingAi(false);
  };

  // SEINFRA Handlers
  const handleSearchSeinfra = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!seinfraQuery) return;
      setLoadingSeinfra(true);
      const results = await searchSeinfraItems(seinfraQuery);
      setSeinfraResults(results.map(r => ({...r, quantity: 1})));
      setLoadingSeinfra(false);
  };
  
  const updateSeinfraQuantity = (index: number, val: number) => {
      const newResults = [...seinfraResults];
      newResults[index].quantity = val;
      setSeinfraResults(newResults);
  };

  const handleAddSeinfraItem = (sItem: any) => {
      if (!selectedProspectId) return;
      const item: BudgetItem = {
          id: Date.now().toString(),
          projectId: selectedProspectId,
          description: `${sItem.description}`,
          quantity: Number(sItem.quantity) || 1,
          unitPrice: sItem.unitPrice,
          unit: sItem.unit,
          category: 'Outros'
      };
      setItems([...items, item]);
  };

  const handleAutoSeinfra = async () => {
      if (!aiPrompt || !selectedProspectId) return;
      setLoadingAi(true);
      const generatedItems = await generateSeinfraBudgetFromText(aiPrompt);
      const itemsWithId = generatedItems.map(i => ({ ...i, projectId: selectedProspectId }));
      setItems([...items, ...itemsWithId]);
      setLoadingAi(false);
      setIsAutoSeinfraModalOpen(false);
      setAiPrompt('');
  };

  const handleAutoBaseFor = async () => {
      if (!aiPrompt || !selectedProspectId) return;
      setLoadingAi(true);
      const generatedItems = await generateBaseForBudgetFromText(aiPrompt);
      const itemsWithId = generatedItems.map(i => ({ ...i, projectId: selectedProspectId }));
      setItems([...items, ...itemsWithId]);
      setLoadingAi(false);
      setIsBaseForModalOpen(false);
      setAiPrompt('');
  };

  const handleOptimizeBudget = async () => {
      if (currentItems.length === 0) {
          alert("Adicione itens ao orçamento antes de otimizar.");
          return;
      }
      setLoadingAi(true);
      const result = await optimizeBudgetForCompetitiveness(currentItems);
      setOptimizationResult(result);
      setIsOptimizationModalOpen(true);
      setLoadingAi(false);
  };

  const handleApplyOptimization = () => {
      if (!optimizationResult) return;
      
      const newItems = items.map(item => {
          const optimization = optimizationResult.optimizedItems.find(o => o.id === item.id);
          if (optimization) {
              return { ...item, unitPrice: optimization.newUnitPrice };
          }
          return item;
      });
      
      setItems(newItems);
      setIsOptimizationModalOpen(false);
      setOptimizationResult(null);
      alert("Orçamento otimizado para competitividade com sucesso!");
  };

  const handleExportPDF = () => {
      window.print();
  };

  const handleSave = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (selectedProspectId) onSaveBudget(selectedProspectId);
  };

  const totalBudget = currentItems.reduce((acc, i) => acc + (i.quantity * i.unitPrice), 0);

  return (
    <div className="flex flex-col md:flex-row h-full md:h-[calc(100vh-100px)] gap-6 animate-fade-in">
        
        {/* Mobile Tab Switcher */}
        <div className="md:hidden flex bg-white p-1 rounded-lg shadow-sm border border-gray-200 mb-2 shrink-0">
            <button 
                onClick={() => setMobileTab('editor')}
                className={`flex-1 py-3 text-sm font-bold rounded-md flex items-center justify-center gap-2 transition-all ${mobileTab === 'editor' ? 'bg-navy-800 text-white shadow-md' : 'text-gray-500'}`}
            >
                <Edit3 size={16}/> Edição & IA
            </button>
            <button 
                onClick={() => setMobileTab('preview')}
                className={`flex-1 py-3 text-sm font-bold rounded-md flex items-center justify-center gap-2 transition-all ${mobileTab === 'preview' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500'}`}
            >
                <Eye size={16}/> Documento
            </button>
        </div>

        {/* Sticky Sidebar (Controls) */}
        <div className={`w-full md:w-1/4 bg-white rounded-xl shadow-sm flex flex-col md:sticky md:top-4 h-auto md:h-[calc(100vh-120px)] print:hidden border border-gray-100 ${mobileTab === 'preview' ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
                <h3 className="font-bold text-navy-900 flex items-center gap-2">
                    <Zap size={18} className="text-yellow-500"/> Gerenciar
                </h3>
                <div className="text-xs text-gray-400 font-mono">v2.0</div>
            </div>
            
            <div className="p-5 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
                {/* Prospect Selector */}
                <div className="bg-white">
                    <label className="text-xs text-navy-600 font-bold block mb-2 uppercase tracking-wider">Prospecção Ativa</label>
                    <div className="flex gap-2">
                        <select 
                            className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white text-navy-900 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                            value={selectedProspectId || ''}
                            onChange={(e) => setSelectedProspectId(e.target.value)}
                        >
                            <option value="" disabled>Selecione...</option>
                            {prospects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                        <button 
                            onClick={() => setIsCreating(true)}
                            type="button"
                            className="bg-navy-800 text-white p-3 rounded-lg hover:bg-navy-700 shadow-sm transition-transform active:scale-95"
                            title="Nova Prospecção"
                        >
                            <Plus size={20}/>
                        </button>
                    </div>
                    {selectedProspect && (
                        <div className="mt-3 text-xs bg-blue-50 p-3 rounded-lg border border-blue-100">
                            <span className={`px-2 py-1 rounded bg-white border border-blue-200 text-blue-800 font-bold shadow-sm`}>
                                {selectedProspect.status}
                            </span>
                            <div className="mt-2 text-gray-600 flex items-center gap-1 font-medium">
                                <MapPin size={12} className="text-blue-500"/> {selectedProspect.address || 'Sem endereço cadastrado'}
                            </div>
                        </div>
                    )}
                </div>

                {/* Manual Item Entry */}
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <label className="text-xs font-bold text-navy-600 uppercase mb-2 block">Adicionar Item Manual</label>
                    <div className="space-y-2">
                        <input 
                            className="w-full border border-gray-300 p-2 rounded text-sm bg-white text-black" 
                            placeholder="Descrição (ex: Cimento)"
                            value={newItem.description}
                            onChange={e => setNewItem({...newItem, description: e.target.value})}
                        />
                        <div className="flex gap-2">
                            <input 
                                type="number" className="w-16 border border-gray-300 p-2 rounded text-sm bg-white text-black" placeholder="Qtd"
                                value={newItem.quantity}
                                onChange={e => setNewItem({...newItem, quantity: Number(e.target.value)})}
                            />
                            <input 
                                className="w-16 border border-gray-300 p-2 rounded text-sm bg-white text-black" placeholder="Un"
                                value={newItem.unit}
                                onChange={e => setNewItem({...newItem, unit: e.target.value})}
                            />
                            <input 
                                type="number" className="flex-1 border border-gray-300 p-2 rounded text-sm bg-white text-black" placeholder="Preço Unit."
                                value={newItem.unitPrice}
                                onChange={e => setNewItem({...newItem, unitPrice: Number(e.target.value)})}
                            />
                        </div>
                        <button 
                            onClick={handleAddItem}
                            className="w-full bg-navy-700 text-white py-2 rounded text-xs font-bold hover:bg-navy-600 flex items-center justify-center gap-1"
                        >
                            <Plus size={14}/> Adicionar Item
                        </button>
                    </div>
                </div>

                {/* Actions */}
                <div className="space-y-3 pt-2">
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">Ferramentas</p>
                    
                    <button 
                        type="button"
                        onClick={() => setIsAutoSeinfraModalOpen(true)}
                        className="w-full bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 transform hover:-translate-y-0.5 transition-all group"
                    >
                        <Zap size={20} className="group-hover:text-yellow-300 transition-colors"/> 
                        <span>SEINFRA-AI Gen</span>
                    </button>

                    <button 
                        type="button"
                        onClick={() => setIsBaseForModalOpen(true)}
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20 transform hover:-translate-y-0.5 transition-all group"
                    >
                        <Building2 size={20} className="group-hover:text-cyan-300 transition-colors"/> 
                        <span>BaseFOR-AI Gen</span>
                    </button>

                    {/* New Competition Optimization Button */}
                    <button 
                        type="button"
                        onClick={handleOptimizeBudget}
                        disabled={loadingAi}
                        className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-400 hover:to-pink-400 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all"
                    >
                        {loadingAi ? <Loader2 className="animate-spin" size={20}/> : <Target size={20}/>}
                        <span>Otimizar para Concorrência</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                        <button 
                            type="button"
                            onClick={() => setIsSeinfraModalOpen(true)}
                            className="bg-white border border-gray-200 hover:border-teal-500 text-gray-700 hover:text-teal-600 py-3 rounded-lg font-bold text-xs flex flex-col items-center justify-center gap-1 shadow-sm transition-all"
                        >
                            <BookOpen size={18}/> Tabela SEINFRA-CE
                        </button>
                        <button 
                            type="button"
                            onClick={handleExportPDF}
                            className="bg-white border border-gray-200 hover:border-red-500 text-gray-700 hover:text-red-600 py-3 rounded-lg font-bold text-xs flex flex-col items-center justify-center gap-1 shadow-sm transition-all"
                        >
                            <FileText size={18}/> Exportar PDF
                        </button>
                    </div>

                    {/* Inline AI Generator */}
                    <div className="bg-gradient-to-br from-purple-50 to-white p-4 rounded-xl border border-purple-100 shadow-sm mt-4">
                        <h4 className="text-xs font-bold text-purple-800 mb-3 flex items-center gap-1">
                            <Sparkles size={14}/> Orçamento Rápido (IA)
                        </h4>
                        <textarea 
                            className="w-full border border-purple-200 rounded-lg p-3 text-sm h-24 mb-3 bg-white text-black focus:ring-2 focus:ring-purple-400 outline-none resize-none"
                            placeholder="Ex: Reforma de banheiro completo com troca de piso e pintura..."
                            value={aiPrompt}
                            onChange={e => setAiPrompt(e.target.value)}
                        ></textarea>
                        <button 
                            type="button"
                            onClick={handleGenerateAi}
                            disabled={loadingAi || !aiPrompt}
                            className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2.5 rounded-lg text-xs font-bold flex justify-center items-center gap-2 shadow-md transition-colors disabled:opacity-50"
                        >
                            {loadingAi ? <Loader2 size={14} className="animate-spin"/> : <Sparkles size={14}/>}
                            Gerar Lista Automática
                        </button>
                    </div>
                </div>

                {/* Save Button at Bottom */}
                <div className="mt-auto pt-4 border-t border-gray-100">
                    <button 
                        type="button"
                        onClick={handleSave}
                        className="w-full bg-green-600 hover:bg-green-500 text-white py-4 rounded-xl font-bold shadow-lg hover:shadow-green-900/20 flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                        {isGenerating ? <Loader2 className="animate-spin" size={20}/> : <Save size={20}/>}
                        Salvar Orçamento
                    </button>
                </div>
            </div>
        </div>

        {/* Document Preview (Print Layout) */}
        <div className={`flex-1 overflow-y-auto md:overflow-y-auto bg-gray-800/30 md:p-8 p-2 rounded-xl shadow-inner flex flex-col items-center print:bg-white print:p-0 print:shadow-none print:block ${mobileTab === 'editor' ? 'hidden md:flex' : 'flex'}`}>
            
            {/* A4 Page Container - WHITE BACKGROUND as requested */}
            <div className="bg-white w-full md:w-[210mm] min-h-[297mm] h-auto p-4 md:p-[20mm] shadow-2xl print:shadow-none print:w-full print:h-auto relative flex flex-col scale-100 md:scale-100 origin-top transition-transform duration-200 print:bg-white">
                <div className="flex-1">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-4">
                        {/* Logo Upload Area (4x4) */}
                        <div className="w-32 h-32 border border-gray-300 border-dashed flex items-center justify-center relative group bg-gray-50 print:border-none print:bg-transparent">
                            <input 
                                type="file" 
                                accept="image/*" 
                                className="absolute inset-0 opacity-0 cursor-pointer print:hidden z-10"
                                onChange={(e) => handleImageUpload(e, 'logo')}
                            />
                            {logoImage ? (
                                <img src={logoImage} alt="Logo" className="w-full h-full object-contain"/>
                            ) : (
                                <div className="text-center text-gray-400 print:hidden">
                                    <Upload size={24} className="mx-auto mb-2"/>
                                    <span className="text-[10px] uppercase font-bold">Inserir Logomarca</span>
                                </div>
                            )}
                        </div>

                        <div className="text-left md:text-right">
                            <p className="text-sm font-bold text-navy-900 mb-1">
                                {new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </p>
                        </div>
                    </div>

                    {/* Intro */}
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-navy-900 mb-2">Prezado(a) {selectedProspect?.client || 'Cliente'},</h2>
                        {selectedProspect?.address && (
                            <div className="flex items-center gap-1 text-sm text-navy-800 mb-4">
                                <MapPin size={14}/> {selectedProspect.address}
                            </div>
                        )}
                        <p className="text-navy-900 text-sm leading-relaxed">
                            Segue orçamento referente a <strong>Mão de Obra e Material</strong> para os serviços solicitados.
                        </p>
                    </div>

                    {/* Table - WHITE BACKGROUND BLOCK */}
                    <div className="mb-8 overflow-x-auto bg-white rounded-sm shadow-sm">
                        <table className="w-full text-sm border-collapse table-fixed border border-gray-300 min-w-[600px]">
                            <thead>
                                <tr className="bg-navy-900 text-white font-bold uppercase text-xs">
                                    <th className="p-3 text-center w-12 border-r border-gray-600">Item</th>
                                    <th className="p-3 text-left border-r border-gray-600">Serviços</th>
                                    <th className="p-3 text-center w-16 border-r border-gray-600">Und</th>
                                    <th className="p-3 text-center w-16 border-r border-gray-600">Quant</th>
                                    <th className="p-3 text-right w-28 border-r border-gray-600">Valor Unit</th>
                                    <th className="p-3 text-right w-28 border-r border-gray-600">Valor Total</th>
                                    <th className="p-3 text-center w-10 print:hidden"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-gray-400 italic">
                                            Adicione itens ao orçamento para visualizar aqui.
                                        </td>
                                    </tr>
                                ) : (
                                    currentItems.map((item, idx) => (
                                        <tr key={item.id} className="border-b border-gray-300 hover:bg-blue-50 bg-white break-inside-avoid print:hover:bg-white">
                                            <td className="p-2 text-center text-black border-r border-gray-300 font-bold">{idx + 1}</td>
                                            <td className="p-2 border-r border-gray-300">
                                                <span className="font-medium text-black block">{item.description}</span>
                                                <span className="text-[10px] text-gray-500 uppercase">{item.category}</span>
                                            </td>
                                            <td className="p-2 text-center text-black border-r border-gray-300">{item.unit}</td>
                                            
                                            {/* Quantity */}
                                            <td className="p-0 text-center text-black border-r border-gray-300 relative h-full align-middle">
                                                <span className="hidden print:flex w-full h-full items-center justify-center text-black font-medium">
                                                    {item.quantity}
                                                </span>
                                                <input 
                                                    type="number" 
                                                    className="w-full h-full text-center bg-transparent focus:bg-blue-100 outline-none text-black p-2 print:hidden"
                                                    value={item.quantity}
                                                    onChange={(e) => handleUpdateItem(item.id, 'quantity', parseFloat(e.target.value))}
                                                />
                                            </td>

                                            {/* Unit Price */}
                                            <td className="p-0 text-right text-black border-r border-gray-300 relative h-full align-middle">
                                                <span className="hidden print:flex w-full h-full items-center justify-end pr-2 text-black font-medium">
                                                    R$ {item.unitPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                </span>
                                                <input 
                                                    type="number" 
                                                    className="w-full h-full text-right bg-transparent focus:bg-blue-100 outline-none pr-2 text-black p-2 print:hidden"
                                                    value={item.unitPrice}
                                                    onChange={(e) => handleUpdateItem(item.id, 'unitPrice', parseFloat(e.target.value))}
                                                />
                                            </td>

                                            {/* Total */}
                                            <td className="p-2 text-right font-bold text-black border-r border-gray-300">
                                                R$ {(item.quantity * item.unitPrice).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                            </td>

                                            {/* Delete Action (Hidden on Print) */}
                                            <td className="p-2 text-center print:hidden">
                                                <button 
                                                    type="button"
                                                    onClick={(e) => handleDeleteItem(e, item.id)}
                                                    className="text-gray-400 hover:text-red-600 transition-colors p-1"
                                                    title="Excluir item"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Grand Total */}
                    <div className="flex justify-end mb-12">
                        <div className="bg-navy-900 text-white px-6 py-3 rounded shadow-sm flex items-center border border-navy-700">
                            <span className="text-sm font-bold uppercase tracking-wider mr-4 text-gray-300">Valor Total</span>
                            <span className="text-2xl font-black">R$ {totalBudget.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                </div>

                {/* Terms & Bank Info Section - Forced Page Break */}
                <div className="print:break-before-page mt-auto">
                     <div className="mb-8">
                        <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-2 border-b-2 border-navy-900 pb-1 w-fit">
                            Forma de Pagamento
                        </h3>
                        <textarea 
                            className="w-full text-sm text-navy-900 leading-relaxed text-justify resize-none focus:outline-none bg-transparent h-24 print:h-auto"
                            defaultValue="Pagamento pode ser feito via PIX, 70% inicio e 30% final, ou valor integral com 4% de desconto, ou em até 12x no cartão de credito (Com acréscimo da maquina) ou medições semanais, de acordo com o avanço da obra."
                        ></textarea>
                     </div>

                     <div className="flex flex-col md:flex-row justify-between items-start md:items-end mt-8 gap-8">
                         <div className="max-w-md">
                             <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-2 border-b-2 border-navy-900 pb-1 w-fit">
                                 Dados Bancários
                             </h3>
                             <div className="text-sm text-navy-900 space-y-1 font-medium">
                                 <p><span className="text-navy-700 font-normal">Banco:</span> Santander</p>
                                 <p><span className="text-navy-700 font-normal">Agência:</span> 1584</p>
                                 <p><span className="text-navy-700 font-normal">Conta Corrente:</span> 13.004331-3</p>
                                 <p><span className="text-navy-700 font-normal">CNPJ:</span> 53.515.575/0001-03</p>
                                 <p><span className="text-navy-700 font-normal">Nome:</span> AZURE PROJETOS E CONSTRUÇÕES LTDA</p>
                                 <p><span className="text-navy-700 font-normal">Chave Pix:</span> 53.515.575/0001-03</p>
                             </div>
                         </div>

                         {/* QR Code Upload/Display */}
                         <div className="w-32 h-32 border border-navy-900/20 flex items-center justify-center relative group print:border-none bg-white/50">
                            <input 
                                type="file" 
                                accept="image/*" 
                                className="absolute inset-0 opacity-0 cursor-pointer print:hidden z-10"
                                onChange={(e) => handleImageUpload(e, 'qr')}
                            />
                            {qrCodeImage ? (
                                <img src={qrCodeImage} alt="QR Code" className="w-full h-full object-contain"/>
                            ) : (
                                <div className="text-center text-navy-500 print:hidden">
                                    <Upload size={20} className="mx-auto mb-1"/>
                                    <span className="text-[8px] uppercase">QR Code</span>
                                </div>
                            )}
                        </div>
                     </div>

                     <div className="text-center mt-16">
                         <p className="text-xs font-bold text-navy-900 uppercase mb-12">PROPOSTA COM VALIDADE DE 5 DIAS ÚTEIS</p>
                         <div className="border-t border-navy-900 w-64 mx-auto pt-2">
                             <p className="text-xs text-navy-600 font-bold uppercase">Assinatura do Responsável</p>
                         </div>
                     </div>
                </div>
                 
                 {/* Footer Strip */}
                <div className="w-full bg-navy-900 text-white p-4 text-[10px] flex flex-col md:flex-row justify-between items-center mt-8 print:bg-navy-900 gap-2 rounded-sm">
                     <div className="flex items-center gap-4">
                         <span className="font-bold">contatoazure085@gmail.com</span>
                         <span className="hidden md:inline">|</span>
                         <span>(85) 9 8991-8866</span>
                     </div>
                     <div className="flex items-center gap-2">
                         <MapPin size={10}/> <span className="text-center md:text-left">R. André Chaves, 590 - Jardim América</span>
                     </div>
                </div>
            </div>
        </div>

        {/* Optimization Modal */}
        {isOptimizationModalOpen && optimizationResult && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm p-4" onClick={() => setIsOptimizationModalOpen(false)}>
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl p-8 animate-fade-in flex flex-col h-[80vh]" onClick={e => e.stopPropagation()}>
                    <div className="flex justify-between items-center mb-6 border-b pb-4">
                        <h3 className="text-2xl font-bold text-navy-900 flex items-center gap-3">
                            <Target size={24} className="text-orange-500"/>
                            Análise de Competitividade
                        </h3>
                        <button type="button" onClick={() => setIsOptimizationModalOpen(false)} className="text-gray-400 hover:text-red-500 p-1"><X size={24}/></button>
                    </div>

                    <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-lg mb-6">
                        <h4 className="font-bold text-orange-800 mb-1">Estratégia da IA</h4>
                        <p className="text-sm text-orange-900">{optimizationResult.strategicSummary}</p>
                    </div>

                    <div className="flex-1 overflow-y-auto border rounded-lg">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="bg-gray-50 text-navy-900 sticky top-0 font-bold">
                                <tr>
                                    <th className="p-3 border-b">Item</th>
                                    <th className="p-3 border-b text-right">Preço Atual</th>
                                    <th className="p-3 border-b text-right text-green-600">Novo Preço</th>
                                    <th className="p-3 border-b">Justificativa</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {currentItems.map(item => {
                                    const optimized = optimizationResult.optimizedItems.find(o => o.id === item.id);
                                    const hasChange = optimized && optimized.newUnitPrice !== item.unitPrice;
                                    
                                    return (
                                        <tr key={item.id} className={hasChange ? 'bg-green-50/30' : ''}>
                                            <td className="p-3 text-navy-900 font-medium">{item.description}</td>
                                            <td className="p-3 text-right text-gray-500 line-through decoration-red-400">
                                                {hasChange && `R$ ${item.unitPrice.toFixed(2)}`}
                                            </td>
                                            <td className="p-3 text-right font-bold text-navy-900">
                                                R$ {(optimized ? optimized.newUnitPrice : item.unitPrice).toFixed(2)}
                                            </td>
                                            <td className="p-3 text-xs text-gray-600 italic">
                                                {optimized ? optimized.reasoning : 'Mantido.'}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-6 flex justify-end gap-4 border-t pt-4">
                        <div className="text-right mr-auto">
                            <p className="text-xs text-gray-500 uppercase">Total Anterior</p>
                            <p className="font-bold text-gray-400 line-through decoration-red-500">R$ {totalBudget.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                        </div>
                        <div className="text-right mr-8">
                            <p className="text-xs text-green-600 font-bold uppercase">Novo Total (Competitivo)</p>
                            <p className="text-2xl font-black text-navy-900">
                                R$ {
                                    currentItems.reduce((acc, item) => {
                                        const opt = optimizationResult.optimizedItems.find(o => o.id === item.id);
                                        return acc + (item.quantity * (opt ? opt.newUnitPrice : item.unitPrice));
                                    }, 0).toLocaleString('pt-BR', {minimumFractionDigits: 2})
                                }
                            </p>
                        </div>
                        <button 
                            onClick={handleApplyOptimization}
                            className="bg-green-600 hover:bg-green-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2"
                        >
                            <CheckCircle size={20}/> Aplicar Otimização
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Creation Modal */}
        {isCreating && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm p-4" onClick={() => setIsCreating(false)}>
                <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
                    <h2 className="text-xl font-bold mb-6 text-navy-900 flex items-center gap-2">
                        <Briefcase size={20} className="text-blue-600"/> Nova Prospecção
                    </h2>
                    <form onSubmit={handleCreateProspect} className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Nome do Projeto</label>
                            <input placeholder="Ex: Reforma Cozinha" className="w-full border border-gray-300 p-3 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 outline-none" value={newProspect.name} onChange={e => setNewProspect({...newProspect, name: e.target.value})} required autoFocus />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Cliente</label>
                            <input placeholder="Nome do Cliente" className="w-full border border-gray-300 p-3 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 outline-none" value={newProspect.client} onChange={e => setNewProspect({...newProspect, client: e.target.value})} required />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Endereço</label>
                            <input placeholder="Endereço da Obra" className="w-full border border-gray-300 p-3 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 outline-none" value={newProspect.address} onChange={e => setNewProspect({...newProspect, address: e.target.value})} />
                        </div>
                        <div className="flex gap-3 pt-4">
                            <button type="button" onClick={() => setIsCreating(false)} className="flex-1 border border-gray-300 p-3 rounded-lg text-gray-600 font-medium hover:bg-gray-50">Cancelar</button>
                            <button type="submit" className="flex-1 bg-navy-800 text-white p-3 rounded-lg font-bold hover:bg-navy-700 shadow-lg">Criar</button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* SEINFRA Modal */}
        {isSeinfraModalOpen && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm p-2" onClick={() => setIsSeinfraModalOpen(false)}>
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl p-6 animate-fade-in h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-between items-center mb-4 border-b pb-2">
                        <h3 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                            <BookOpen size={20} className="text-teal-600"/>
                            Tabela SEINFRA-CE
                        </h3>
                        <button type="button" onClick={() => setIsSeinfraModalOpen(false)} className="text-gray-400 hover:text-red-500 p-2">
                            <X size={24} />
                        </button>
                    </div>
                    
                    <form onSubmit={handleSearchSeinfra} className="flex gap-2 mb-4">
                        <input 
                            className="flex-1 border border-gray-300 p-3 rounded-lg bg-white text-black outline-none focus:border-teal-500"
                            placeholder="Pesquisar serviço..."
                            value={seinfraQuery}
                            onChange={(e) => setSeinfraQuery(e.target.value)}
                            autoFocus
                        />
                        <button 
                            type="submit" 
                            disabled={loadingSeinfra}
                            className="bg-teal-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-teal-700 disabled:opacity-50 shadow-md"
                        >
                            {loadingSeinfra ? <Loader2 className="animate-spin"/> : <Search size={20}/>}
                        </button>
                    </form>

                    <div className="flex-1 overflow-y-auto border rounded-lg custom-scrollbar">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-700 sticky top-0 shadow-sm">
                                <tr>
                                    <th className="p-3 border-b w-20">Código</th>
                                    <th className="p-3 border-b">Descrição</th>
                                    <th className="p-3 border-b w-16 text-center">Unid</th>
                                    <th className="p-3 border-b w-28 text-right">Preço</th>
                                    <th className="p-3 border-b w-24 text-center">Qtd</th>
                                    <th className="p-3 border-b w-16"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {seinfraResults.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-teal-50 transition-colors border-b last:border-0">
                                        <td className="p-3 text-gray-500 font-mono text-xs font-bold">{item.code}</td>
                                        <td className="p-3 text-navy-900 font-medium">{item.description}</td>
                                        <td className="p-3 text-center text-gray-600 bg-gray-50">{item.unit}</td>
                                        <td className="p-3 text-right font-bold text-teal-700 bg-teal-50/30">
                                            R$ {item.unitPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="p-3 text-center">
                                            <input 
                                                type="number" 
                                                min="0.01"
                                                step="0.01"
                                                className="w-16 border border-gray-300 rounded p-1.5 text-center bg-white text-black font-bold"
                                                value={item.quantity}
                                                onChange={(e) => updateSeinfraQuantity(idx, parseFloat(e.target.value))}
                                            />
                                        </td>
                                        <td className="p-3 text-center">
                                            <button 
                                                type="button"
                                                onClick={() => {
                                                    handleAddSeinfraItem(item);
                                                    alert('Item adicionado!');
                                                }}
                                                className="text-white bg-teal-600 hover:bg-teal-700 p-2 rounded-lg shadow-sm transition-transform active:scale-90"
                                            >
                                                <Plus size={16}/>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {seinfraResults.length === 0 && !loadingSeinfra && (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-gray-400 italic">
                                            Digite algo para pesquisar na base oficial SEINFRA-CE.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )}

        {/* Auto SEINFRA Modal */}
        {isAutoSeinfraModalOpen && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm p-4" onClick={() => setIsAutoSeinfraModalOpen(false)}>
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8 animate-fade-in" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-between items-center mb-6 border-b pb-4">
                        <h3 className="text-2xl font-bold text-navy-900 flex items-center gap-3">
                            <Sparkles size={24} className="text-yellow-500"/>
                            SEINFRA-AI Gen
                        </h3>
                        <button type="button" onClick={() => setIsAutoSeinfraModalOpen(false)} className="text-gray-400 hover:text-red-500 p-1">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-xl border-l-4 border-blue-500 mb-6 text-sm text-blue-900 shadow-inner">
                        <p className="font-bold mb-1 text-blue-700">Como funciona?</p>
                        <p>Descreva o escopo da obra (ex: "Construção de um muro de 20m com reboco e pintura"). 
                        A IA irá buscar os itens oficiais da tabela SEINFRA-CE, calcular quantidades estimadas e montar o orçamento completo.</p>
                    </div>

                    <div className="space-y-4">
                        <label className="block text-sm font-bold text-gray-700">Descrição do Escopo</label>
                        <textarea 
                            className="w-full border border-gray-300 rounded-xl p-4 h-40 bg-white text-black focus:ring-2 focus:ring-teal-500 outline-none text-base shadow-sm resize-none"
                            placeholder="Digite aqui o que precisa ser orçado..."
                            value={aiPrompt}
                            onChange={e => setAiPrompt(e.target.value)}
                        ></textarea>
                        
                        <button 
                            type="button"
                            onClick={handleAutoSeinfra}
                            disabled={loadingAi || !aiPrompt}
                            className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-3 transition-all transform hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                        >
                            {loadingAi ? (
                                <>
                                    <Loader2 className="animate-spin" size={24}/> Consultando SEINFRA-CE e Gerando...
                                </>
                            ) : (
                                <>
                                    <Zap size={24} className="text-yellow-300"/> SEINFRA-AI Gen
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* BaseFOR-AI Gen Modal */}
        {isBaseForModalOpen && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm p-4" onClick={() => setIsBaseForModalOpen(false)}>
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8 animate-fade-in" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-between items-center mb-6 border-b pb-4">
                        <h3 className="text-2xl font-bold text-navy-900 flex items-center gap-3">
                            <Building2 size={24} className="text-blue-600"/>
                            BaseFOR-AI Gen
                        </h3>
                        <button type="button" onClick={() => setIsBaseForModalOpen(false)} className="text-gray-400 hover:text-red-500 p-1">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="bg-indigo-50 p-4 rounded-xl border-l-4 border-indigo-500 mb-6 text-sm text-indigo-900 shadow-inner">
                        <p className="font-bold mb-1 text-indigo-700">Orçamento de Mercado (Fortaleza-CE)</p>
                        <p>Gere um orçamento baseado nos preços de mercado praticados atualmente em Fortaleza e Região Metropolitana, ideal para clientes privados.</p>
                    </div>

                    <div className="space-y-4">
                        <label className="block text-sm font-bold text-gray-700">Descrição do Projeto</label>
                        <textarea 
                            className="w-full border border-gray-300 rounded-xl p-4 h-40 bg-white text-black focus:ring-2 focus:ring-indigo-500 outline-none text-base shadow-sm resize-none"
                            placeholder="Descreva o serviço (ex: Reforma de apartamento de 70m² com troca de piso...)"
                            value={aiPrompt}
                            onChange={e => setAiPrompt(e.target.value)}
                        ></textarea>
                        
                        <button 
                            type="button"
                            onClick={handleAutoBaseFor}
                            disabled={loadingAi || !aiPrompt}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-3 transition-all transform hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                        >
                            {loadingAi ? (
                                <>
                                    <Loader2 className="animate-spin" size={24}/> Calculando Valores de Mercado...
                                </>
                            ) : (
                                <>
                                    <Building2 size={24} className="text-cyan-300"/> Gerar Orçamento BaseFOR
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default Budgets;
