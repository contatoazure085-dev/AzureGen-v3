
import React, { useState, useEffect } from 'react';
import { 
    TeamMember, TeamRole, TeamProduction, TeamPayment, TeamAdvance, TeamAssignment, Project, TeamAIReport 
} from '../types';
import { analyzeTeamPerformance } from '../services/geminiService';
import { 
    Users, UserPlus, DollarSign, TrendingUp, BrainCircuit, 
    Plus, Save, Trash2, CheckCircle, AlertTriangle, 
    FileText, Download, Briefcase, Loader2, Sparkles, X 
} from 'lucide-react';

interface GenEquipesAIProps {
  projects: Project[];
  members: TeamMember[];
  setMembers: React.Dispatch<React.SetStateAction<TeamMember[]>>;
  assignments: TeamAssignment[];
  setAssignments: React.Dispatch<React.SetStateAction<TeamAssignment[]>>;
  payments: TeamPayment[];
  setPayments: React.Dispatch<React.SetStateAction<TeamPayment[]>>;
  advances: TeamAdvance[];
  setAdvances: React.Dispatch<React.SetStateAction<TeamAdvance[]>>;
  productions: TeamProduction[];
  setProductions: React.Dispatch<React.SetStateAction<TeamProduction[]>>;
}

const GenEquipesAI: React.FC<GenEquipesAIProps> = ({ 
    projects, members, setMembers, assignments, setAssignments,
    payments, setPayments, advances, setAdvances, productions, setProductions 
}) => {
    const [activeTab, setActiveTab] = useState<'team' | 'finance' | 'production' | 'ai'>('team');
    const [showModal, setShowModal] = useState(false);
    const [selectedProject, setSelectedProject] = useState<string>(projects[0]?.id || '');
    
    // Forms
    const [newMember, setNewMember] = useState<Partial<TeamMember>>({
        name: '', role: 'Pedreiro', type: 'Diarista', dailyRate: 150, status: 'Ativo'
    });
    const [newProduction, setNewProduction] = useState<Partial<TeamProduction>>({ quantity: 0, unit: 'm²', description: '' });
    const [newPayment, setNewPayment] = useState<Partial<TeamPayment>>({ amount: 0, type: 'Diária' });

    // AI Report
    const [aiReport, setAiReport] = useState<TeamAIReport | null>(null);
    const [loadingAi, setLoadingAi] = useState(false);

    useEffect(() => {
        if (!selectedProject && projects.length > 0) setSelectedProject(projects[0].id);
    }, [projects, selectedProject]);

    // --- HANDLERS ---
    const handleAddMember = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMember.name && newMember.dailyRate) {
            const m: TeamMember = {
                id: Date.now().toString(),
                name: newMember.name!,
                role: newMember.role as TeamRole,
                type: newMember.type as any,
                dailyRate: Number(newMember.dailyRate),
                status: 'Ativo',
                phone: newMember.phone,
                notes: newMember.notes
            };
            setMembers(prev => [...prev, m]);
            setShowModal(false);
            setNewMember({ name: '', role: 'Pedreiro', type: 'Diarista', dailyRate: 150, status: 'Ativo' });
            alert("Colaborador adicionado com sucesso!");
        }
    };

    const handleDeleteMember = (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (window.confirm("ATENÇÃO: Deseja realmente remover este colaborador?")) {
            setMembers(prev => prev.filter(m => m.id !== id));
            alert("Colaborador removido.");
        }
    };

    const handleLogProduction = (e: React.MouseEvent, memberId: string) => {
        e.preventDefault();
        e.stopPropagation();

        if (!newProduction.quantity || !newProduction.description) return;
        const prod: TeamProduction = {
            id: Date.now().toString(),
            memberId,
            projectId: selectedProject,
            date: new Date().toISOString(),
            description: newProduction.description,
            quantity: Number(newProduction.quantity),
            unit: newProduction.unit || 'un'
        };
        setProductions(prev => [...prev, prod]);
        setNewProduction({ quantity: 0, unit: 'm²', description: '' });
        alert("Produção registrada com sucesso!");
    };

    const handleAddPayment = (e: React.MouseEvent, memberId: string) => {
        e.preventDefault();
        e.stopPropagation();

        if (!newPayment.amount) return;
        const pay: TeamPayment = {
            id: Date.now().toString(),
            memberId,
            projectId: selectedProject,
            date: new Date().toISOString(),
            amount: Number(newPayment.amount),
            type: newPayment.type as any || 'Diária'
        };
        setPayments(prev => [...prev, pay]);
        setNewPayment({ amount: 0, type: 'Diária' });
        alert("Pagamento registrado com sucesso!");
    };

    const runAiAnalysis = async () => {
        setLoadingAi(true);
        const analysis = await analyzeTeamPerformance(members, productions, payments);
        setAiReport({
            id: Date.now().toString(),
            generatedAt: new Date().toISOString(),
            productivityAnalysis: analysis.analysis,
            costProjection: analysis.costProjection,
            recommendations: analysis.recommendations,
            teamHealth: analysis.teamHealth as any
        });
        setLoadingAi(false);
    };

    const exportPDF = () => window.print();

    // --- RENDER ---
    return (
        <div className="space-y-6 animate-fade-in font-sans text-navy-900">
            {/* Header */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 rounded-full text-blue-700">
                        <Users size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-navy-900">Gen Equipes AI</h2>
                        <p className="text-xs text-gray-500">Gestão Inteligente de Recursos Humanos</p>
                    </div>
                </div>
                
                <div className="flex flex-col sm:flex-row items-stretch gap-4 w-full lg:w-auto">
                     <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded-lg border border-gray-200 flex-1 lg:flex-none">
                        <Briefcase size={16} className="text-gray-500"/>
                        <select 
                            value={selectedProject}
                            onChange={(e) => setSelectedProject(e.target.value)}
                            className="bg-white border-none text-navy-900 font-bold focus:ring-0 cursor-pointer text-sm outline-none w-full"
                        >
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                     </div>
                     
                     {/* Scrollable Tabs for Mobile */}
                     <div className="flex bg-gray-100 p-1 rounded-lg overflow-x-auto whitespace-nowrap scrollbar-hide">
                        {['team', 'finance', 'production', 'ai'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={`px-4 py-2 rounded-md text-sm font-bold capitalize transition-all flex-shrink-0 ${activeTab === tab ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                {tab === 'ai' ? 'Análise IA' : tab === 'team' ? 'Equipe' : tab === 'finance' ? 'Financeiro' : 'Produção'}
                            </button>
                        ))}
                     </div>
                </div>
            </div>

            {/* CONTENT */}
            <div className="bg-white min-h-[500px] rounded-xl shadow-sm p-4 md:p-6 border border-gray-200">
                
                {/* TEAM TAB */}
                {activeTab === 'team' && (
                    <div>
                        <div className="flex justify-between mb-6 items-center">
                            <h3 className="font-bold text-navy-900 flex items-center gap-2"><Users size={18}/> Colaboradores</h3>
                            <button 
                                type="button"
                                onClick={() => setShowModal(true)} 
                                className="bg-navy-800 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-navy-700 flex items-center gap-2 shadow-md"
                            >
                                <UserPlus size={16}/> <span className="hidden sm:inline">Adicionar</span>
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {members.map(m => (
                                <div key={m.id} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow relative group bg-white">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-bold text-lg text-navy-900">{m.name}</h4>
                                            <p className="text-sm text-gray-600 font-medium">{m.role} • {m.type}</p>
                                        </div>
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${m.status === 'Ativo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {m.status}
                                        </span>
                                    </div>
                                    <div className="mt-4 text-sm text-gray-600 space-y-1">
                                        <p>Diária: <span className="font-bold text-navy-900">R$ {m.dailyRate.toFixed(2)}</span></p>
                                        <p className="truncate">Contato: {m.phone || '-'}</p>
                                    </div>
                                    <button 
                                        type="button"
                                        onClick={(e) => handleDeleteMember(e, m.id)} 
                                        className="absolute top-4 right-4 text-gray-300 hover:text-red-600 transition-all p-2 rounded-full hover:bg-red-50"
                                        title="Excluir Colaborador"
                                    >
                                        <Trash2 size={18}/>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* FINANCE TAB */}
                {activeTab === 'finance' && (
                    <div>
                        <h3 className="font-bold text-navy-900 mb-6 flex items-center gap-2"><DollarSign size={18}/> Controle Financeiro</h3>
                        <div className="overflow-x-auto rounded-lg border border-gray-200">
                            <table className="w-full text-sm border-collapse min-w-[600px]">
                                <thead className="bg-gray-50 text-navy-700 font-bold uppercase text-xs">
                                    <tr>
                                        <th className="p-3 text-left">Colaborador</th>
                                        <th className="p-3 text-right">Total Pago</th>
                                        <th className="p-3 text-right">Adiantamentos</th>
                                        <th className="p-3 text-center">Novo Pagamento</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {members.map(m => {
                                        const paid = payments.filter(p => p.memberId === m.id).reduce((acc, c) => acc + c.amount, 0);
                                        const adv = advances.filter(a => a.memberId === m.id).reduce((acc, c) => acc + c.amount, 0);
                                        return (
                                            <tr key={m.id} className="hover:bg-gray-50">
                                                <td className="p-4 font-bold text-navy-900">{m.name}</td>
                                                <td className="p-4 text-right text-green-600 font-bold">R$ {paid.toFixed(2)}</td>
                                                <td className="p-4 text-right text-orange-500 font-medium">R$ {adv.toFixed(2)}</td>
                                                <td className="p-4 flex justify-center gap-2 items-center">
                                                    <div className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden">
                                                        <span className="pl-2 text-gray-400 text-xs">R$</span>
                                                        <input 
                                                            type="number" placeholder="0.00" 
                                                            className="w-20 px-1 py-1.5 bg-white text-black focus:outline-none text-sm"
                                                            onChange={e => setNewPayment({ ...newPayment, amount: parseFloat(e.target.value) })}
                                                        />
                                                    </div>
                                                    <button 
                                                        type="button"
                                                        onClick={(e) => handleAddPayment(e, m.id)} 
                                                        className="bg-green-600 text-white px-4 py-1.5 rounded-lg hover:bg-green-700 font-bold text-xs shadow-sm"
                                                    >
                                                        Pagar
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* PRODUCTION TAB */}
                {activeTab === 'production' && (
                    <div>
                        <h3 className="font-bold text-navy-900 mb-6 flex items-center gap-2"><TrendingUp size={18}/> Registro de Produção</h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                {members.map(m => (
                                    <div key={m.id} className="border border-gray-200 p-4 rounded-xl bg-gray-50/50 flex flex-col sm:flex-row justify-between items-center gap-4">
                                        <div className="text-center sm:text-left">
                                            <p className="font-bold text-navy-900">{m.name}</p>
                                            <p className="text-xs text-gray-500 font-medium uppercase">{m.role}</p>
                                        </div>
                                        <div className="flex gap-2 items-center w-full sm:w-auto">
                                            <input 
                                                placeholder="Qtd" type="number" 
                                                className="w-20 border border-gray-300 rounded-lg p-2 bg-white text-black text-sm shadow-sm"
                                                onChange={e => setNewProduction({...newProduction, quantity: Number(e.target.value)})}
                                            />
                                            <input 
                                                placeholder="Desc (ex: m²)" 
                                                className="flex-1 sm:w-32 border border-gray-300 rounded-lg p-2 bg-white text-black text-sm shadow-sm"
                                                onChange={e => setNewProduction({...newProduction, description: e.target.value})}
                                            />
                                            <button 
                                                type="button"
                                                onClick={(e) => handleLogProduction(e, m.id)} 
                                                className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 shadow-sm"
                                                title="Registrar"
                                            >
                                                <Plus size={18}/>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="bg-blue-50 p-6 rounded-xl h-fit border border-blue-100">
                                <h4 className="font-bold text-blue-800 mb-4 text-sm uppercase tracking-wider">Histórico Recente</h4>
                                <ul className="text-sm space-y-3 text-blue-900">
                                    {productions.length === 0 && <li className="text-blue-400 italic text-center py-4">Nenhuma produção registrada.</li>}
                                    {productions.slice(-5).map(p => {
                                        const member = members.find(m => m.id === p.memberId);
                                        return (
                                            <li key={p.id} className="flex justify-between border-b border-blue-200 pb-2 last:border-0 items-center">
                                                <span className="font-medium">{member?.name}</span>
                                                <span className="font-bold bg-white px-2 py-1 rounded text-xs text-blue-700 shadow-sm">{p.quantity} {p.unit} - {p.description}</span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                {/* AI TAB */}
                {activeTab === 'ai' && (
                    <div className="print:p-0">
                        {!aiReport ? (
                            <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <BrainCircuit size={64} className="mx-auto text-purple-300 mb-4"/>
                                <h3 className="text-lg font-bold text-navy-900 mb-2">Inteligência Artificial</h3>
                                <p className="text-gray-500 mb-6 max-w-md mx-auto">A IA analisará todos os dados de produção, custos e prazos para gerar insights estratégicos sobre sua equipe.</p>
                                <button 
                                    type="button"
                                    onClick={runAiAnalysis} 
                                    disabled={loadingAi}
                                    className="bg-purple-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-purple-700 disabled:opacity-70 flex items-center gap-2 mx-auto transition-transform hover:scale-105"
                                >
                                    {loadingAi ? <Loader2 className="animate-spin"/> : <Sparkles/>}
                                    Gerar Relatório de Equipe
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center border-b pb-4">
                                    <h3 className="text-2xl font-bold text-navy-900">Relatório de Inteligência de Equipe</h3>
                                    <button 
                                        type="button"
                                        onClick={exportPDF} 
                                        className="text-gray-500 hover:text-navy-900 flex gap-2 items-center text-sm border px-3 py-1 rounded hover:bg-gray-100"
                                    >
                                        <Download size={16}/> Exportar PDF
                                    </button>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="p-6 bg-blue-50 rounded-xl border-l-4 border-blue-500 shadow-sm">
                                        <h4 className="font-bold text-blue-800 mb-2 text-sm uppercase">Análise de Produtividade</h4>
                                        <p className="text-sm text-blue-900 leading-relaxed">{aiReport.productivityAnalysis}</p>
                                    </div>
                                    <div className="p-6 bg-green-50 rounded-xl border-l-4 border-green-500 shadow-sm">
                                        <h4 className="font-bold text-green-800 mb-2 text-sm uppercase">Saúde da Equipe</h4>
                                        <p className="text-3xl font-black text-green-900 mb-2">{aiReport.teamHealth}</p>
                                        <p className="text-xs text-green-700 font-medium bg-green-100 p-2 rounded">{aiReport.costProjection}</p>
                                    </div>
                                    <div className="p-6 bg-purple-50 rounded-xl border-l-4 border-purple-500 shadow-sm">
                                        <h4 className="font-bold text-purple-800 mb-2 flex items-center gap-2 text-sm uppercase"><BrainCircuit size={16}/> Recomendações</h4>
                                        <ul className="text-sm space-y-3">
                                            {aiReport.recommendations.map((rec, i) => (
                                                <li key={i} className="flex gap-2 items-start">
                                                    <span className="bg-purple-200 text-purple-800 text-[10px] w-5 h-5 flex items-center justify-center rounded-full mt-0.5 flex-shrink-0 font-bold">{i+1}</span>
                                                    <span className="text-purple-900">{rec}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                                <button 
                                    type="button"
                                    onClick={() => setAiReport(null)} 
                                    className="text-sm text-gray-400 hover:text-gray-600 underline mt-4 block text-center w-full"
                                >
                                    Nova Análise
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ADD MEMBER MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm p-4" onClick={() => setShowModal(false)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fade-in" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <h3 className="font-bold text-xl text-navy-900">Novo Colaborador</h3>
                            <button type="button" onClick={() => setShowModal(false)} className="text-gray-400 hover:text-red-500 p-1">
                                <X size={24}/>
                            </button>
                        </div>
                        <form onSubmit={handleAddMember} className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nome Completo</label>
                                <input 
                                    className="w-full border border-gray-300 p-3 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 outline-none" 
                                    placeholder="Ex: João Silva" 
                                    value={newMember.name} 
                                    onChange={e => setNewMember({...newMember, name: e.target.value})} 
                                    required 
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Função</label>
                                    <select 
                                        className="w-full border border-gray-300 p-3 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 outline-none" 
                                        value={newMember.role} 
                                        onChange={e => setNewMember({...newMember, role: e.target.value as any})}
                                    >
                                        {['Pedreiro', 'Pintor', 'Ajudante', 'Eletricista', 'Mestre de Obras'].map(r => <option key={r} value={r}>{r}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tipo</label>
                                    <select 
                                        className="w-full border border-gray-300 p-3 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 outline-none" 
                                        value={newMember.type} 
                                        onChange={e => setNewMember({...newMember, type: e.target.value as any})}
                                    >
                                        {['CLT', 'Diarista', 'Terceirizado'].map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Diária (R$)</label>
                                <input 
                                    className="w-full border border-gray-300 p-3 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 outline-none" 
                                    type="number" 
                                    placeholder="0.00" 
                                    value={newMember.dailyRate} 
                                    onChange={e => setNewMember({...newMember, dailyRate: Number(e.target.value)})} 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Telefone</label>
                                <input 
                                    className="w-full border border-gray-300 p-3 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 outline-none" 
                                    placeholder="(00) 00000-0000" 
                                    value={newMember.phone || ''} 
                                    onChange={e => setNewMember({...newMember, phone: e.target.value})} 
                                />
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button 
                                    type="button" 
                                    onClick={() => setShowModal(false)} 
                                    className="flex-1 border border-gray-300 py-3 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
                                >
                                    Cancelar
                                </button>
                                <button 
                                    type="submit" 
                                    className="flex-1 bg-navy-800 text-white py-3 rounded-lg hover:bg-navy-700 font-bold shadow-lg"
                                >
                                    Salvar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GenEquipesAI;
