
import React, { useState, useMemo, useEffect } from 'react';
import { Project, ScheduleItem, BudgetItem } from '../types';
import { generateScheduleFromProject } from '../services/geminiService';
import { Plus, Sparkles, Loader2, X, Save, Edit2, Trash2, FileText, Download } from 'lucide-react';

interface ScheduleProps {
  projects: Project[];
  schedules: ScheduleItem[];
  setSchedules: React.Dispatch<React.SetStateAction<ScheduleItem[]>>;
  budgetItems: BudgetItem[];
}

const Schedule: React.FC<ScheduleProps> = ({ projects, schedules, setSchedules, budgetItems }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Auto-select first project if none selected
  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const [newItem, setNewItem] = useState<Partial<ScheduleItem>>({
    taskName: '',
    category: 'Serviços Gerais',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    status: 'Pendente',
    physicalWeight: 1.0,
    progress: 0
  });

  const projectSchedules = useMemo(() => 
    schedules.filter(s => s.projectId === selectedProjectId), 
    [schedules, selectedProjectId]
  );
  
  const currentProject = projects.find(p => p.id === selectedProjectId);

  const getDuration = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    const diffTime = Math.abs(e.getTime() - s.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  // Generate Timeline Dates (Dynamic based on project range)
  const timelineDates = useMemo<Date[]>(() => {
    if (projectSchedules.length === 0) {
       const dates: Date[] = [];
       const today = new Date();
       // Default view: 30 days from today
       for (let i = 0; i < 35; i++) {
           const d = new Date(today);
           d.setDate(today.getDate() + i);
           dates.push(d);
       }
       return dates;
    }
    
    // Find min/max dates from tasks
    const startDates = projectSchedules.map(s => new Date(s.startDate).getTime());
    const endDates = projectSchedules.map(s => new Date(s.endDate).getTime());
    const minDate = new Date(Math.min(...startDates));
    const maxDate = new Date(Math.max(...endDates));
    
    const dates: Date[] = [];
    const current = new Date(minDate);
    current.setDate(current.getDate() - 3); // Buffer start
    const end = new Date(maxDate);
    end.setDate(end.getDate() + 7); // Buffer end

    // Limit to reasonable display (e.g., max 60 days rendered for performance, could add pagination)
    let count = 0;
    while (current <= end && count < 60) {
        dates.push(new Date(current));
        current.setDate(current.getDate() + 1);
        count++;
    }
    return dates;
  }, [projectSchedules]);

  const isDayInTask = (date: Date, task: ScheduleItem) => {
      const d = date.getTime();
      const s = new Date(task.startDate).setHours(0,0,0,0);
      const e = new Date(task.endDate).setHours(0,0,0,0);
      return d >= s && d <= e;
  };

  // Group items by Category
  const groupedSchedule = useMemo(() => {
      return projectSchedules.reduce((acc, item) => {
          if (!acc[item.category]) acc[item.category] = [];
          acc[item.category].push(item);
          return acc;
      }, {} as Record<string, ScheduleItem[]>);
  }, [projectSchedules]);

  // CRUD Handlers
  const handleOpenModal = () => {
      setEditingId(null);
      setNewItem({ 
        taskName: '', 
        category: 'Serviços Gerais', 
        startDate: new Date().toISOString().split('T')[0], 
        endDate: new Date().toISOString().split('T')[0], 
        status: 'Pendente',
        physicalWeight: 1.0,
        progress: 0 
      });
      setIsModalOpen(true);
  };

  const handleEdit = (item: ScheduleItem) => {
      setEditingId(item.id);
      setNewItem(item);
      setIsModalOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      if(window.confirm('Tem certeza que deseja excluir esta atividade?')) {
          setSchedules(prev => prev.filter(s => s.id !== id));
      }
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.taskName || !newItem.startDate) return;
    
    if (editingId) {
        setSchedules(prev => prev.map(s => s.id === editingId ? { ...s, ...newItem } as ScheduleItem : s));
    } else {
        const item: ScheduleItem = {
            id: Date.now().toString(),
            projectId: selectedProjectId,
            taskName: newItem.taskName!,
            category: newItem.category || 'Serviços Gerais',
            startDate: newItem.startDate!,
            endDate: newItem.endDate || newItem.startDate!,
            status: newItem.status as any || 'Pendente',
            physicalWeight: Number(newItem.physicalWeight) || 0,
            progress: Number(newItem.progress) || 0
        };
        setSchedules(prev => [...prev, item]);
    }
    setIsModalOpen(false);
  };

  const handleImportFromBudget = () => {
      if (!selectedProjectId) return;
      const projectBudgetItems = budgetItems.filter(i => i.projectId === selectedProjectId);
      if (projectBudgetItems.length === 0) {
          alert("Nenhum item de orçamento encontrado para esta obra. Certifique-se que a Prospecção foi aprovada e convertida em Obra.");
          return;
      }
      if(window.confirm(`Foram encontrados ${projectBudgetItems.length} itens no orçamento. Deseja criar o cronograma automaticamente?`)) {
          const categories = new Set(projectBudgetItems.map(i => i.category));
          const newScheduleItems: ScheduleItem[] = [];
          const startDate = new Date();
          let currentDayOffset = 0;

          categories.forEach(cat => {
              if (!cat) return;
              const start = new Date(startDate);
              start.setDate(start.getDate() + currentDayOffset);
              const end = new Date(start);
              end.setDate(end.getDate() + 4); // Default 5 days per category
              
              const item: ScheduleItem = {
                  id: Date.now().toString() + Math.random().toString(),
                  projectId: selectedProjectId,
                  taskName: `Execução: ${cat}`,
                  category: cat as string,
                  startDate: start.toISOString().split('T')[0],
                  endDate: end.toISOString().split('T')[0],
                  status: 'Pendente',
                  physicalWeight: 100 / categories.size, 
                  progress: 0
              };
              newScheduleItems.push(item);
              currentDayOffset += 5; // Stagger by 5 days
          });
          setSchedules(prev => [...prev, ...newScheduleItems]);
      }
  };

  const handleGenerateAiSchedule = async () => {
    if (!currentProject) return;
    setLoading(true);
    try {
      const generatedItems = await generateScheduleFromProject(`${currentProject.name} - ${currentProject.client}`);
      // Cast to array to ensure type safety if inference issues occur
      const items = generatedItems as ScheduleItem[];
      if (items && Array.isArray(items)) {
        const itemsWithIds = items.map(i => ({
          ...i,
          projectId: selectedProjectId,
          progress: 0
        }));
        setSchedules(prev => [...prev, ...itemsWithIds]);
      }
    } catch (error) {
      console.error("Error generating schedule:", error);
    }
    setLoading(false);
  };

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans print:m-0 print:p-0 print:w-full">
      
      {/* --- CONTROLS (Hidden on Print) --- */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-wrap gap-4 justify-between items-center print:hidden">
        <div className="flex items-center gap-2">
            <label className="text-sm font-bold text-navy-700">Selecione a Obra:</label>
            <select 
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="bg-white border border-gray-300 rounded px-3 py-1.5 text-sm font-medium text-navy-900 focus:ring-2 focus:ring-blue-500 outline-none w-64"
            >
                {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
                ))}
            </select>
        </div>
        
        <div className="flex gap-2">
            <button 
                type="button"
                onClick={handleImportFromBudget}
                className="bg-teal-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-teal-500 flex items-center gap-2"
            >
                <FileText size={16} /> Importar Orçamento
            </button>
            <button 
                type="button"
                onClick={handleOpenModal}
                className="bg-navy-800 text-white px-4 py-2 rounded text-sm font-medium hover:bg-navy-700 flex items-center gap-2"
            >
                <Plus size={16} /> Adicionar
            </button>
            <button 
                type="button"
                onClick={handleGenerateAiSchedule}
                disabled={loading}
                className="bg-purple-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-purple-500 flex items-center gap-2 disabled:opacity-50"
            >
                {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                IA
            </button>
            <button 
                type="button"
                onClick={handleExportPDF}
                className="bg-red-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-red-500 flex items-center gap-2"
            >
                <Download size={16} /> Exportar PDF
            </button>
        </div>
      </div>

      {/* --- DOCUMENT LAYOUT (Visible on Print) --- */}
      <div className="bg-white shadow-lg print:shadow-none w-full max-w-[297mm] min-h-[210mm] mx-auto print:max-w-none print:w-full overflow-hidden">
         
         {/* REPORT HEADER */}
         <div className="border-b-4 border-navy-900 p-6 flex justify-between items-end print:px-0 print:pt-0">
             <div className="flex items-center gap-4">
                 {/* NEW AG.O LOGO - REPORT HEADER */}
                 <div className="flex items-baseline bg-white px-2 rounded">
                     <span className="text-4xl font-black text-navy-900 tracking-tighter">AG</span>
                     <span className="text-4xl font-black text-[#3B82F6] tracking-tighter">.O</span>
                 </div>
                 <div>
                     <h1 className="text-2xl font-bold text-navy-900 uppercase tracking-widest leading-none">Cronograma Físico</h1>
                     <p className="text-sm text-gray-500 mt-1">Planejamento e Acompanhamento de Obra</p>
                 </div>
             </div>
             <div className="text-right">
                 <p className="text-xs text-gray-400 uppercase font-bold">Obra</p>
                 <p className="text-lg font-bold text-navy-900">{currentProject?.name || 'Selecione uma Obra'}</p>
                 <p className="text-sm text-gray-600">{currentProject?.client}</p>
             </div>
         </div>

         {/* LEGEND */}
         <div className="bg-gray-50 px-6 py-2 border-b border-gray-200 flex gap-6 justify-end text-xs font-bold uppercase text-navy-900 print:px-0">
             <div className="flex items-center gap-2">
                 <div className="w-4 h-4 bg-blue-200 border border-blue-400 rounded-sm"></div>
                 <span className="text-navy-900">Planejado</span>
             </div>
             <div className="flex items-center gap-2">
                 <div className="w-4 h-4 bg-green-500 border border-green-600 rounded-sm"></div>
                 <span className="text-navy-900">Executado / Concluído</span>
             </div>
             <div className="flex items-center gap-2">
                 <div className="w-4 h-4 bg-orange-100 border border-orange-200 rounded-sm"></div>
                 <span className="text-navy-900">Hoje</span>
             </div>
         </div>

         {/* GANTT TABLE */}
         <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full border-collapse text-xs">
                <thead>
                    <tr className="bg-gray-100 text-navy-900 uppercase border-b border-gray-300 font-bold">
                        <th className="p-3 border border-gray-400 w-64 text-left sticky left-0 z-10 bg-gray-100 print:static text-navy-900">ATIVIDADE</th>
                        <th className="p-2 border border-gray-400 w-20 text-center text-navy-900">INÍCIO</th>
                        <th className="p-2 border border-gray-400 w-12 text-center text-navy-900">DIAS</th>
                        <th className="p-2 border border-gray-400 w-24 text-center text-navy-900" colSpan={2}>PESO / %</th>
                        <th className="p-2 border border-gray-400 w-16 text-center print:hidden text-navy-900">AÇÕES</th>
                        {timelineDates.map((date, i) => (
                            <th key={i} className={`border border-gray-400 min-w-[32px] text-[9px] text-center p-0 ${
                                date.toDateString() === new Date().toDateString() ? 'bg-orange-400 text-navy-900' : 'bg-white text-gray-800 print:bg-white'
                            }`}>
                                <div className="flex flex-col items-center justify-center h-10 leading-tight">
                                    <span className="text-[10px] font-bold">{date.getDate()}</span>
                                    <span className="text-[8px] uppercase">{date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.','')}</span>
                                </div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {Object.entries(groupedSchedule).map(([category, items]) => (
                        <React.Fragment key={category}>
                            <tr className="bg-gray-50 border-b border-gray-300 font-bold text-navy-800 uppercase print:bg-gray-50">
                                <td className="p-2 pl-4 border-l border-r border-gray-300 sticky left-0 bg-gray-50 print:bg-gray-50" colSpan={6 + timelineDates.length}>
                                    {category}
                                </td>
                            </tr>
                            {(items as ScheduleItem[]).map((item) => {
                                const duration = getDuration(item.startDate, item.endDate);
                                return (
                                    <tr key={item.id} className="hover:bg-blue-50 print:hover:bg-transparent group">
                                        <td className="p-2 border border-gray-300 truncate max-w-[250px] font-medium pl-6 sticky left-0 bg-white group-hover:bg-blue-50 print:bg-white">
                                            {item.taskName}
                                        </td>
                                        <td className="p-1 border border-gray-300 text-center text-gray-500">
                                            {new Date(item.startDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                                        </td>
                                        <td className="p-1 border border-gray-300 text-center font-bold">
                                            {duration}
                                        </td>
                                        <td className="p-1 border border-gray-300 text-center text-gray-500 w-12">
                                            {item.physicalWeight.toFixed(1)}%
                                        </td>
                                        <td className="p-1 border border-gray-300 text-center font-bold text-blue-600 w-12">
                                            {item.progress.toFixed(0)}%
                                        </td>
                                        <td className="p-1 border border-gray-300 text-center print:hidden">
                                            <div className="flex justify-center gap-1">
                                                <button type="button" onClick={() => handleEdit(item)} className="text-blue-500 hover:text-blue-700"><Edit2 size={14}/></button>
                                                <button type="button" onClick={(e) => handleDelete(e, item.id)} className="text-red-500 hover:text-red-700"><Trash2 size={14}/></button>
                                            </div>
                                        </td>
                                        {timelineDates.map((date, i) => {
                                            const isPlanned = isDayInTask(date, item);
                                            const isToday = date.toDateString() === new Date().toDateString();
                                            
                                            const taskStart = new Date(item.startDate).getTime();
                                            const totalDurationMs = duration * 24 * 60 * 60 * 1000;
                                            const currentDayMs = date.getTime() - taskStart;
                                            const percentPosition = (currentDayMs / totalDurationMs) * 100;
                                            const isCompletedPortion = isPlanned && percentPosition <= item.progress;

                                            return (
                                                <td key={i} className={`border border-gray-300 p-0 h-8 text-center align-middle ${isToday ? 'bg-orange-50' : ''}`}>
                                                    {isPlanned && (
                                                        <div className="w-full h-5 bg-blue-200 relative mx-auto">
                                                            {isCompletedPortion && (
                                                                <div className="absolute inset-0 bg-green-500 border border-green-600"></div>
                                                            )}
                                                            {!isCompletedPortion && (
                                                                <div className="absolute inset-0 border border-blue-300"></div>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                );
                            })}
                        </React.Fragment>
                    ))}
                </tbody>
            </table>
         </div>
         
         <div className="mt-8 p-6 border-t border-gray-200 flex justify-between items-center text-xs text-gray-500 print:px-0">
             <p>Gerado por AzureGen.Obras</p>
             <p>Página 1 de 1</p>
         </div>

      </div>

      {/* Modal for Task Editing */}
      {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm print:hidden">
              <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg animate-fade-in">
                  <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h3 className="font-bold text-navy-900 text-lg">{editingId ? 'Editar Atividade' : 'Nova Atividade'}</h3>
                    <button type="button" onClick={() => setIsModalOpen(false)}><X size={20} className="text-gray-400"/></button>
                  </div>
                  <form onSubmit={handleSaveItem} className="space-y-4">
                      <input list="categories" className="w-full border border-gray-300 p-2 rounded bg-white text-black" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} placeholder="Categoria (ex: Serviços Preliminares)" />
                      <datalist id="categories"><option value="Serviços Preliminares"/><option value="Fundação"/><option value="Estrutura"/></datalist>
                      <input className="w-full border border-gray-300 p-2 rounded bg-white text-black" value={newItem.taskName} onChange={e => setNewItem({...newItem, taskName: e.target.value})} placeholder="Atividade" required />
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs text-gray-500 mb-1">Data Início</label>
                              <input type="date" className="w-full border border-gray-300 p-2 rounded bg-white text-black" value={newItem.startDate} onChange={e => setNewItem({...newItem, startDate: e.target.value})} required />
                          </div>
                          <div>
                              <label className="block text-xs text-gray-500 mb-1">Data Fim</label>
                              <input type="date" className="w-full border border-gray-300 p-2 rounded bg-white text-black" value={newItem.endDate} onChange={e => setNewItem({...newItem, endDate: e.target.value})} required />
                          </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs text-gray-500 mb-1">Peso Físico (%)</label>
                              <input type="number" step="0.1" className="w-full border border-gray-300 p-2 rounded bg-white text-black" value={newItem.physicalWeight} onChange={e => setNewItem({...newItem, physicalWeight: parseFloat(e.target.value)})} placeholder="Ex: 5.0" />
                          </div>
                          <div>
                              <label className="block text-xs text-gray-500 mb-1">Progresso Atual (%)</label>
                              <input type="number" max="100" className="w-full border border-gray-300 p-2 rounded bg-white text-black" value={newItem.progress} onChange={e => setNewItem({...newItem, progress: parseFloat(e.target.value)})} placeholder="Ex: 50" />
                          </div>
                      </div>
                      <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-medium"><Save size={18} /> Salvar</button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Schedule;
