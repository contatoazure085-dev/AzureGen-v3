
import React, { useState, useEffect } from 'react';
import { Project, BudgetItem, GenScheduleTask, GenAiReport, Prospect } from '../types';
import { recalculateSmartSchedule, generateProgressReport } from '../services/geminiService';
import { 
  BrainCircuit, Sparkles, AlertTriangle, CheckCircle, 
  Calendar, TrendingUp, FileText, Download, Loader2, RefreshCw 
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface GenObrasAIProps {
  projects: Project[];
  prospects: Prospect[]; // Added to allow viewing saved budgets
  budgetItems: BudgetItem[];
  aiSchedules: Record<string, GenScheduleTask[]>; // Passed from global state
  setAiSchedules: React.Dispatch<React.SetStateAction<Record<string, GenScheduleTask[]>>>;
}

const GenObrasAI: React.FC<GenObrasAIProps> = ({ projects, prospects, budgetItems, aiSchedules, setAiSchedules }) => {
  const [selectedId, setSelectedId] = useState<string>(''); // Can be ProjectID or ProspectID
  const [tasks, setTasks] = useState<GenScheduleTask[]>([]);
  const [report, setReport] = useState<GenAiReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [issuesInput, setIssuesInput] = useState('');
  const [viewMode, setViewMode] = useState<'gantt' | 'update' | 'report'>('gantt');

  // Combine Projects and Saved Budgets (Prospects) for the dropdown
  // If a prospect is converted, show the Project (which shares the ID), otherwise show Prospect
  const availableSelections = [
    ...projects.map(p => ({ id: p.id, name: p.name, type: 'Obra' })),
    ...prospects.filter(p => !projects.find(proj => proj.id === p.id)).map(p => ({ id: p.id, name: p.name, type: 'Orçamento Salvo' }))
  ];

  useEffect(() => {
    if (!selectedId && availableSelections.length > 0) {
        setSelectedId(availableSelections[0].id);
    }
  }, [availableSelections]);

  useEffect(() => {
    if (selectedId) {
      setTasks(aiSchedules[selectedId] || []);
      // Reset report when switching (or could cache reports too in global state if needed)
      setReport(null); 
    }
  }, [selectedId, aiSchedules]);

  const handleUpdateTaskProgress = (taskId: string, progress: number) => {
    const updatedTasks = tasks.map(t => {
        if (t.id === taskId) {
            const status = progress === 100 ? 'Concluído' : progress > 0 ? 'Em Andamento' : 'Pendente';
            return { ...t, progress, status: status as any };
        }
        return t;
    });
    setTasks(updatedTasks);
    setAiSchedules(prev => ({ ...prev, [selectedId]: updatedTasks }));
  };

  const handleRecalculate = async () => {
    if (!issuesInput && !confirm("Recalcular apenas com base no progresso atual?")) return;
    
    setLoading(true);
    const adjustedTasks = await recalculateSmartSchedule(tasks, issuesInput);
    setTasks(adjustedTasks);
    setAiSchedules(prev => ({ ...prev, [selectedId]: adjustedTasks }));
    
    // Auto-generate report after recalculation
    const newReport = await generateProgressReport(adjustedTasks);
    if (newReport) {
        setReport(newReport);
    }
    
    setLoading(false);
    setIssuesInput('');
    setViewMode('report');
  };

  const handleExportPDF = () => {
    window.print();
  };

  // Graph Data Logic
  const graphData = tasks.map(t => ({
    name: t.name.substring(0, 10) + '...',
    Planejado: 100, // Ideally should be time-based curve, simplified for demo
    Real: t.progress,
    status: t.status
  }));

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* Header & Controls */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 print:hidden">
        <div className="flex items-center gap-3">
           <div className="p-3 bg-purple-100 rounded-full text-purple-700">
              <BrainCircuit size={24} />
           </div>
           <div>
             <h2 className="text-2xl font-bold text-navy-900">Gen Obras AI</h2>
             <p className="text-xs text-gray-500">Gestão Inteligente de Cronogramas (Obras & Orçamentos)</p>
           </div>
        </div>

        <div className="flex items-center gap-4">
           <select 
             value={selectedId}
             onChange={(e) => setSelectedId(e.target.value)}
             className="border border-gray-300 rounded p-2 text-sm bg-white text-black min-w-[200px]"
           >
             {availableSelections.map(item => (
                 <option key={item.id} value={item.id}>
                     {item.type === 'Obra' ? '🏗️' : '📄'} {item.name}
                 </option>
             ))}
           </select>
           
           <div className="flex bg-gray-100 p-1 rounded-lg">
              <button 
                onClick={() => setViewMode('gantt')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'gantt' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                 Cronograma
              </button>
              <button 
                onClick={() => setViewMode('update')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'update' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                 Atualizar
              </button>
              <button 
                onClick={() => setViewMode('report')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'report' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                 Relatórios
              </button>
           </div>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="bg-white min-h-[600px] rounded-lg shadow-lg overflow-hidden border border-gray-200 print:shadow-none print:border-none">
        
        {/* --- VIEW: GANTT / SCHEDULE LIST --- */}
        {viewMode === 'gantt' && (
            <div className="p-6">
                {tasks.length === 0 ? (
                    <div className="text-center py-20">
                        <Sparkles size={48} className="mx-auto text-purple-300 mb-4" />
                        <h3 className="text-xl font-bold text-navy-900 mb-2">Cronograma em Geração ou Inexistente</h3>
                        <p className="text-gray-500 mb-6">
                            Vá para a aba "Criar Orçamento", adicione itens e clique em "Salvar & Gerar Cronograma" para ativar a IA.
                        </p>
                    </div>
                ) : (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                                <Calendar size={20} className="text-purple-600"/>
                                Linha do Tempo Inteligente
                            </h3>
                            <div className="text-sm text-gray-500">
                                {tasks.length} atividades planejadas
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <thead className="bg-gray-50 text-navy-700 uppercase text-xs">
                                    <tr>
                                        <th className="p-3 text-left border-b">Atividade</th>
                                        <th className="p-3 text-center border-b">Início Previsto</th>
                                        <th className="p-3 text-center border-b">Fim Previsto</th>
                                        <th className="p-3 text-center border-b">Duração</th>
                                        <th className="p-3 text-center border-b w-32">Progresso Real</th>
                                        <th className="p-3 text-left border-b">Observações IA</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {tasks.map(task => (
                                        <tr key={task.id} className="hover:bg-purple-50 transition-colors group">
                                            <td className="p-3 font-medium text-navy-900">{task.name}</td>
                                            <td className="p-3 text-center text-gray-600">{new Date(task.plannedStart).toLocaleDateString()}</td>
                                            <td className="p-3 text-center text-gray-600">{new Date(task.plannedEnd).toLocaleDateString()}</td>
                                            <td className="p-3 text-center text-gray-500">{task.duration} dias</td>
                                            <td className="p-3">
                                                <div className="flex items-center gap-2">
                                                    <input 
                                                        type="range" min="0" max="100" step="10"
                                                        value={task.progress}
                                                        onChange={(e) => handleUpdateTaskProgress(task.id, Number(e.target.value))}
                                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                                                    />
                                                    <span className="text-xs font-bold w-8">{task.progress}%</span>
                                                </div>
                                            </td>
                                            <td className="p-3 text-xs text-purple-600 italic">
                                                {task.aiObservation && <span className="flex items-center gap-1"><Sparkles size={10}/> {task.aiObservation}</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        )}

        {/* --- VIEW: UPDATE / RECALCULATION --- */}
        {viewMode === 'update' && (
            <div className="p-6 max-w-3xl mx-auto">
                <div className="text-center mb-8">
                    <div className="inline-block p-4 bg-blue-50 rounded-full mb-4">
                        <RefreshCw size={32} className="text-blue-600"/>
                    </div>
                    <h3 className="text-2xl font-bold text-navy-900">Atualização Inteligente</h3>
                    <p className="text-gray-500 mt-2">
                        Informe problemas, atrasos ou imprevistos. A IA irá recalcular todo o cronograma, reorganizar dependências e sugerir correções.
                    </p>
                </div>

                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-inner mb-6">
                    <label className="block text-sm font-bold text-navy-700 mb-2">
                        O que aconteceu na obra?
                    </label>
                    <textarea 
                        className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none h-32 bg-white text-black"
                        placeholder="Ex: A chuva atrasou a fundação em 3 dias; O fornecedor de cimento não entregou; Terminamos a demolição antes do prazo..."
                        value={issuesInput}
                        onChange={(e) => setIssuesInput(e.target.value)}
                    ></textarea>
                    <div className="flex justify-end mt-2 text-xs text-gray-400">
                        A IA analisará o impacto no caminho crítico.
                    </div>
                </div>

                <button 
                    onClick={handleRecalculate}
                    disabled={loading || tasks.length === 0}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-xl font-bold shadow-lg transition-all flex justify-center items-center gap-3 text-lg disabled:opacity-70"
                >
                    {loading ? (
                        <>
                            <Loader2 className="animate-spin" size={24} /> Analisando Impactos...
                        </>
                    ) : (
                        <>
                            <Sparkles size={24} /> Recalcular Cronograma com IA
                        </>
                    )}
                </button>
            </div>
        )}

        {/* --- VIEW: REPORTS & GRAPH --- */}
        {viewMode === 'report' && (
            <div className="p-8 print:p-0">
                <div className="flex justify-between items-center mb-8 print:hidden">
                    <h3 className="text-xl font-bold text-navy-900 flex items-center gap-2">
                        <FileText className="text-purple-600" /> Relatório de Inteligência
                    </h3>
                    <button 
                        onClick={handleExportPDF}
                        className="bg-navy-800 text-white px-4 py-2 rounded flex items-center gap-2 text-sm font-medium hover:bg-navy-700"
                    >
                        <Download size={16} /> Exportar PDF
                    </button>
                </div>

                {/* Report Header (Visible on Print) */}
                <div className="mb-8 border-b-4 border-purple-600 pb-4">
                    <h1 className="text-3xl font-bold text-navy-900 uppercase tracking-wider">Relatório Gen Obras AI</h1>
                    <div className="flex justify-between mt-2 text-gray-600">
                        <p>Referência: <span className="font-bold text-navy-800">
                            {availableSelections.find(s => s.id === selectedId)?.name}
                        </span></p>
                        <p>Gerado em: {new Date().toLocaleDateString()}</p>
                    </div>
                </div>

                {/* Performance Graph */}
                <div className="mb-8 bg-white p-4 rounded-lg border border-gray-200 print:border-none print:p-0">
                    <h4 className="text-sm font-bold text-gray-500 uppercase mb-4 flex items-center gap-2">
                        <TrendingUp size={16}/> Performance: Previsto vs Real
                    </h4>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={graphData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                <XAxis dataKey="name" tick={{fontSize: 10}} stroke="#9ca3af" />
                                <YAxis domain={[0, 100]} tick={{fontSize: 10}} stroke="#9ca3af" />
                                <Tooltip 
                                    contentStyle={{backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                                />
                                <Legend />
                                <Line type="monotone" dataKey="Planejado" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{r: 6}} />
                                <Line type="monotone" dataKey="Real" stroke="#10b981" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* AI Report Content */}
                {report ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div className="bg-gray-50 p-6 rounded-lg border-l-4 border-blue-500">
                                <h5 className="font-bold text-navy-900 mb-2">Status Geral</h5>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="block text-gray-500">Progresso Físico</span>
                                        <span className="text-2xl font-bold text-navy-900">{report.physicalProgress.toFixed(1)}%</span>
                                    </div>
                                    <div>
                                        <span className="block text-gray-500">Atraso Estimado</span>
                                        <span className={`text-2xl font-bold ${report.delayDays > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                            {report.delayDays} dias
                                        </span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-gray-50 p-6 rounded-lg border-l-4 border-purple-500">
                                <h5 className="font-bold text-navy-900 mb-2 flex items-center gap-2">
                                    <AlertTriangle size={16} className="text-purple-600"/> Análise de Risco
                                </h5>
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    {report.riskAnalysis}
                                </p>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm print:border print:shadow-none">
                            <h5 className="font-bold text-navy-900 mb-4 flex items-center gap-2">
                                <CheckCircle size={18} className="text-green-600"/> Recomendações da IA
                            </h5>
                            <ul className="space-y-3">
                                {report.recommendations.map((rec, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                                        <span className="w-5 h-5 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold mt-0.5 flex-shrink-0">
                                            {idx + 1}
                                        </span>
                                        {rec}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                        <p className="text-gray-400">Nenhum relatório gerado ainda. Clique em "Recalcular" na aba Atualizar.</p>
                    </div>
                )}
            </div>
        )}

      </div>
    </div>
  );
};

export default GenObrasAI;
