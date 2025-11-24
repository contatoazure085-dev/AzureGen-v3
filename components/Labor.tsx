
import React, { useState, useEffect } from 'react';
import { Worker, WorkerRole, DailyLog, Advance, Project } from '../types';
import { Plus, CheckCircle, UserPlus, DollarSign, Edit2, Save, X, Trash2, Briefcase } from 'lucide-react';

interface LaborProps {
  workers: Worker[];
  setWorkers: React.Dispatch<React.SetStateAction<Worker[]>>;
  logs: DailyLog[];
  setLogs: React.Dispatch<React.SetStateAction<DailyLog[]>>;
  advances: Advance[];
  setAdvances: React.Dispatch<React.SetStateAction<Advance[]>>;
  projects: Project[];
}

const Labor: React.FC<LaborProps> = ({ workers, setWorkers, logs, setLogs, advances, setAdvances, projects }) => {
  const [newWorker, setNewWorker] = useState<Partial<Worker>>({ name: '', dailyRate: 100, role: WorkerRole.AJUDANTE });
  const [editingWorkerId, setEditingWorkerId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Worker>>({});
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');

  // Auto-select first project
  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  // Advance State
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [advanceData, setAdvanceData] = useState({ workerId: '', amount: 0, description: '' });

  const handleAddWorker = () => {
    if (!newWorker.name) return;
    const w: Worker = {
      id: Date.now().toString(),
      name: newWorker.name,
      role: newWorker.role || WorkerRole.AJUDANTE,
      dailyRate: Number(newWorker.dailyRate),
      active: true
    };
    setWorkers([...workers, w]);
    setNewWorker({ name: '', dailyRate: 100, role: WorkerRole.AJUDANTE });
  };

  const startEditing = (worker: Worker) => {
      setEditingWorkerId(worker.id);
      setEditForm(worker);
  };

  const saveEdit = () => {
      setWorkers(workers.map(w => w.id === editingWorkerId ? { ...w, ...editForm } : w));
      setEditingWorkerId(null);
  };

  const handleDeleteWorker = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      if(window.confirm('Deseja excluir este colaborador?')) {
          setWorkers(prev => prev.filter(w => w.id !== id));
      }
  };

  const handleLogDay = (e: React.MouseEvent, workerId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!selectedProjectId) {
        alert("Selecione uma obra ativa acima para registrar o dia.");
        return;
    }

    const log: DailyLog = {
      id: Date.now().toString(),
      workerId,
      projectId: selectedProjectId,
      date: new Date().toISOString().split('T')[0],
      hoursWorked: 8,
      paid: false
    };
    setLogs([...logs, log]);
    alert(`Dia registrado para a obra selecionada!`);
  };

  const handleAddAdvance = (e: React.FormEvent) => {
      e.preventDefault();
      if (advanceData.workerId && advanceData.amount > 0) {
          const newAdvance: Advance = {
              id: Date.now().toString(),
              workerId: advanceData.workerId,
              amount: Number(advanceData.amount),
              description: advanceData.description || 'Adiantamento',
              date: new Date().toISOString()
          };
          setAdvances([...advances, newAdvance]);
          setShowAdvanceModal(false);
          setAdvanceData({ workerId: '', amount: 0, description: '' });
      }
  };

  // Calculations
  const getStats = (workerId: string) => {
    const workerLogs = logs.filter(l => l.workerId === workerId && !l.paid);
    const worker = workers.find(w => w.id === workerId);
    const rate = worker ? worker.dailyRate : 0;
    
    const totalWorkValue = workerLogs.length * rate;
    const totalAdvances = advances.filter(a => a.workerId === workerId).reduce((acc, curr) => acc + curr.amount, 0);
    
    const netReceivable = totalWorkValue - totalAdvances;

    return { totalWorkValue, totalAdvances, netReceivable, daysUnpaid: workerLogs.length };
  };

  const payWorker = (e: React.MouseEvent, workerId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if(window.confirm("Confirmar pagamento? Os dias trabalhados serão marcados como pagos.")) {
        setLogs(logs.map(l => l.workerId === workerId ? { ...l, paid: true } : l));
        setAdvances(advances.filter(a => a.workerId !== workerId));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
        <div>
             <h2 className="text-2xl font-bold text-navy-900">Gestão de Equipe & Diárias</h2>
        </div>
        <div className="flex gap-3">
             <div className="flex items-center space-x-2 bg-navy-50 p-2 rounded border border-gray-200">
                <span className="text-sm font-medium text-navy-700 flex items-center gap-1"><Briefcase size={14}/> Obra Atual:</span>
                <select 
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="bg-white border border-gray-300 text-navy-900 font-bold focus:ring-0 cursor-pointer p-1 rounded text-sm w-48"
                >
                    <option value="" disabled>Selecione a Obra</option>
                    {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>
            </div>
            <button 
                onClick={() => setShowAdvanceModal(true)}
                type="button"
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg shadow-sm flex items-center gap-2 text-sm font-medium transition-colors"
            >
                <DollarSign size={16} />
                Registrar Adiantamento
            </button>
        </div>
      </div>

      {/* Add Worker Card */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-navy-100">
        <h3 className="text-sm font-bold text-navy-400 uppercase mb-4 flex items-center">
            <UserPlus className="mr-2" size={16}/> Novo Colaborador
        </h3>
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-gray-500 mb-1">Nome Completo</label>
            <input 
              className="w-full border border-gray-300 p-2 rounded text-sm bg-white text-black"
              value={newWorker.name}
              onChange={e => setNewWorker({...newWorker, name: e.target.value})}
              placeholder="Ex: João da Silva"
            />
          </div>
          <div className="w-40">
            <label className="block text-xs text-gray-500 mb-1">Função</label>
            <select 
              className="w-full border border-gray-300 p-2 rounded text-sm bg-white text-black"
              value={newWorker.role}
              onChange={e => setNewWorker({...newWorker, role: e.target.value as WorkerRole})}
            >
              {Object.values(WorkerRole).map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>
          <div className="w-32">
            <label className="block text-xs text-gray-500 mb-1">Diária (R$)</label>
            <input 
              type="number"
              className="w-full border border-gray-300 p-2 rounded text-sm bg-white text-black"
              value={newWorker.dailyRate}
              onChange={e => setNewWorker({...newWorker, dailyRate: parseFloat(e.target.value)})}
            />
          </div>
          <button 
            onClick={handleAddWorker}
            type="button"
            className="bg-navy-800 text-white px-4 py-2 rounded hover:bg-navy-700 transition-colors h-[38px] text-sm font-medium"
          >
            Cadastrar
          </button>
        </div>
      </div>

      {/* Workers List */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-navy-50 border-b border-gray-200">
            <tr>
              <th className="p-4 text-xs font-bold text-navy-500 uppercase tracking-wider">Colaborador</th>
              <th className="p-4 text-xs font-bold text-navy-500 uppercase tracking-wider">Função</th>
              <th className="p-4 text-xs font-bold text-navy-500 uppercase tracking-wider">Diária</th>
              <th className="p-4 text-xs font-bold text-navy-500 uppercase tracking-wider">Dias Pend.</th>
              <th className="p-4 text-xs font-bold text-navy-500 uppercase tracking-wider">Adiantamentos</th>
              <th className="p-4 text-xs font-bold text-navy-500 uppercase tracking-wider">A Receber Líquido</th>
              <th className="p-4 text-xs font-bold text-navy-500 uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {workers.map(worker => {
              const stats = getStats(worker.id);
              const isEditing = editingWorkerId === worker.id;

              return (
                <tr key={worker.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="p-4 font-medium text-navy-900">
                      {isEditing ? (
                          <input 
                            value={editForm.name} 
                            onChange={e => setEditForm({...editForm, name: e.target.value})}
                            className="border rounded px-2 py-1 w-full bg-white text-black"
                          />
                      ) : worker.name}
                  </td>
                  <td className="p-4">
                    {isEditing ? (
                         <select 
                            value={editForm.role}
                            onChange={e => setEditForm({...editForm, role: e.target.value as WorkerRole})}
                            className="border rounded px-2 py-1 text-xs bg-white text-black"
                          >
                             {Object.values(WorkerRole).map(r => <option key={r} value={r}>{r}</option>)}
                          </select>
                    ) : (
                        <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full border border-blue-100">
                        {worker.role}
                        </span>
                    )}
                  </td>
                  <td className="p-4 text-gray-600">
                      {isEditing ? (
                           <input 
                           type="number"
                           value={editForm.dailyRate} 
                           onChange={e => setEditForm({...editForm, dailyRate: Number(e.target.value)})}
                           className="border rounded px-2 py-1 w-20 bg-white text-black"
                         />
                      ) : `R$ ${worker.dailyRate.toFixed(2)}`}
                  </td>
                  <td className="p-4 text-gray-500 text-sm">{stats.daysUnpaid}</td>
                  <td className="p-4 text-orange-500 text-sm">{stats.totalAdvances > 0 ? `R$ ${stats.totalAdvances.toFixed(2)}` : '-'}</td>
                  <td className={`p-4 font-bold ${stats.netReceivable < 0 ? 'text-red-500' : 'text-green-600'}`}>
                     R$ {stats.netReceivable.toFixed(2)}
                  </td>
                  <td className="p-4 flex justify-end space-x-2">
                    {isEditing ? (
                        <>
                            <button type="button" onClick={saveEdit} className="text-green-600 p-1 hover:bg-green-50 rounded"><Save size={16}/></button>
                            <button type="button" onClick={() => setEditingWorkerId(null)} className="text-red-500 p-1 hover:bg-red-50 rounded"><X size={16}/></button>
                        </>
                    ) : (
                        <>
                            <button 
                            type="button"
                            onClick={() => startEditing(worker)}
                            className="text-gray-400 hover:text-blue-600 p-1"
                            title="Editar"
                            >
                            <Edit2 size={16} />
                            </button>
                            <button 
                                type="button"
                                onClick={(e) => handleDeleteWorker(e, worker.id)}
                                className="text-gray-400 hover:text-red-500 p-1"
                                title="Excluir"
                            >
                                <Trash2 size={16} />
                            </button>
                            <button 
                            type="button"
                            onClick={(e) => handleLogDay(e, worker.id)}
                            className="text-navy-600 hover:text-navy-800 text-xs flex items-center bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded"
                            title="Marcar dia trabalhado hoje"
                            >
                            <Plus size={14} className="mr-1"/> Dia
                            </button>
                            {stats.netReceivable > 0 && (
                            <button 
                                type="button"
                                onClick={(e) => payWorker(e, worker.id)}
                                className="text-green-600 hover:text-green-800 text-xs flex items-center bg-green-50 hover:bg-green-100 px-2 py-1 rounded border border-green-200"
                            >
                                <CheckCircle size={14} className="mr-1"/> Pagar
                            </button>
                            )}
                        </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Advance Modal */}
      {showAdvanceModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
              <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm animate-fade-in">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-navy-900">Novo Adiantamento</h3>
                    <button type="button" onClick={() => setShowAdvanceModal(false)}><X size={20} className="text-gray-400"/></button>
                  </div>
                  <form onSubmit={handleAddAdvance} className="space-y-4">
                      <div>
                          <label className="block text-xs text-gray-500 mb-1">Colaborador</label>
                          <select 
                            className="w-full border border-gray-300 p-2 rounded bg-white text-black"
                            value={advanceData.workerId}
                            onChange={e => setAdvanceData({...advanceData, workerId: e.target.value})}
                            required
                          >
                              <option value="">Selecione...</option>
                              {workers.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                          </select>
                      </div>
                      <div>
                          <label className="block text-xs text-gray-500 mb-1">Valor (R$)</label>
                          <input 
                            type="number" 
                            className="w-full border border-gray-300 p-2 rounded bg-white text-black"
                            value={advanceData.amount}
                            onChange={e => setAdvanceData({...advanceData, amount: parseFloat(e.target.value)})}
                            required
                          />
                      </div>
                      <div>
                          <label className="block text-xs text-gray-500 mb-1">Motivo (Opcional)</label>
                          <input 
                            type="text" 
                            className="w-full border border-gray-300 p-2 rounded bg-white text-black"
                            placeholder="Ex: Vale transporte"
                            value={advanceData.description}
                            onChange={e => setAdvanceData({...advanceData, description: e.target.value})}
                          />
                      </div>
                      <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded font-medium">
                          Salvar Adiantamento
                      </button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Labor;
