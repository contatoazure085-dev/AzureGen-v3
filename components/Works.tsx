

import React, { useState } from 'react';
import { Project, Prospect } from '../types';
import { Plus, Building, Calendar, User, BarChart2, X, Save, Edit2, Trash2, Download, FileText, CheckCircle, Loader2, PenTool, MapPin } from 'lucide-react';

interface WorksProps {
  projects: Project[];
  prospects: Prospect[];
  onAddProject: (project: Project) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (id: string) => void;
  onImportBudget: (id: string) => Promise<void>;
}

const Works: React.FC<WorksProps> = ({ projects, prospects, onAddProject, onUpdateProject, onDeleteProject, onImportBudget }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [importingId, setImportingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Project>>({
    name: '',
    client: '',
    address: '',
    status: 'Planejamento',
    progress: 0,
    startDate: new Date().toISOString().split('T')[0]
  });

  const handleOpenModal = (e?: React.MouseEvent) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    setFormData({
        name: '',
        client: '',
        address: '',
        status: 'Planejamento',
        progress: 0,
        startDate: new Date().toISOString().split('T')[0]
    });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleEdit = (project: Project) => {
      setFormData(project);
      setEditingId(project.id);
      setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
      if (window.confirm('Tem certeza que deseja excluir esta obra?')) {
          onDeleteProject(id);
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.client) {
      if (editingId) {
          // Update
          onUpdateProject({
              ...formData,
              id: editingId
          } as Project);
      } else {
          // Create
          const newProject: Project = {
            id: Date.now().toString(),
            name: formData.name,
            client: formData.client,
            address: formData.address,
            status: formData.status || 'Planejamento',
            progress: Number(formData.progress) || 0,
            startDate: formData.startDate || new Date().toISOString().split('T')[0]
          };
          onAddProject(newProject);
      }
      setIsModalOpen(false);
    }
  };

  const handleImport = async (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      
      if (window.confirm('Deseja importar este orçamento? Uma nova obra será criada automaticamente.')) {
          setImportingId(id);
          try {
            console.log(`Importando orçamento ${id}...`);
            await onImportBudget(id);
            console.log(`Importação concluída.`);
            setIsImportModalOpen(false);
          } catch (error) {
            console.error("Erro na importação:", error);
            alert("Falha ao importar obra. Verifique o console.");
          } finally {
            setImportingId(null);
          }
      }
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'Em Andamento': return 'bg-blue-100 text-blue-700';
          case 'Concluído': return 'bg-green-100 text-green-700';
          case 'Pausado': return 'bg-red-100 text-red-700';
          default: return 'bg-gray-100 text-gray-700';
      }
  };

  // Filter prospects that are NOT already projects (by ID match, assuming conversion uses same ID)
  // Also show prospects that are ready for conversion ('Em Negociação' or 'Fechado' but not 'Convertido')
  // Wait, handleApprove marks as 'Convertido em Obra'.
  const availableProspects = prospects.filter(p => 
    (p.status === 'Em Negociação' || p.status === 'Fechado') && 
    !projects.find(proj => proj.id === p.id)
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
          <Building className="text-blue-600" />
          Minhas Obras
        </h2>
        <div className="flex gap-3">
            {/* Secondary Manual Option */}
            <button 
              type="button"
              onClick={handleOpenModal}
              className="text-navy-600 hover:text-navy-800 px-3 py-2 text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <PenTool size={16} />
              Criar Manualmente
            </button>
            {/* Primary Import Option */}
            <button 
              type="button"
              onClick={(e) => { e.preventDefault(); setIsImportModalOpen(true); }}
              className="bg-navy-800 hover:bg-navy-700 text-white px-4 py-2 rounded-lg shadow-md flex items-center gap-2 transition-colors"
            >
              <Plus size={20} />
              Adicionar Nova Obra
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(project => (
          <div key={project.id} className="bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden flex flex-col">
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-4">
                 <div className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusColor(project.status)}`}>
                     {project.status}
                 </div>
                 <div className="flex space-x-1">
                    <button 
                        type="button"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleEdit(project); }}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors rounded-full hover:bg-blue-50"
                        title="Editar"
                    >
                        <Edit2 size={16} className="pointer-events-none" />
                    </button>
                    <button 
                        type="button"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDelete(project.id); }}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-full hover:bg-red-50"
                        title="Excluir"
                    >
                        <Trash2 size={16} className="pointer-events-none" />
                    </button>
                 </div>
              </div>
              
              <h3 className="text-xl font-bold text-navy-900 mb-1">{project.name}</h3>
              <div className="space-y-1 mb-4">
                <p className="text-sm text-gray-500 flex items-center gap-1">
                    <User size={14}/> {project.client}
                </p>
                {project.address && (
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin size={14}/> {project.address}
                  </p>
                )}
              </div>
              
              <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                      <span className="flex items-center gap-1"><Calendar size={14}/> Início</span>
                      <span className="font-medium">{new Date(project.startDate).toLocaleDateString('pt-BR')}</span>
                  </div>
                  
                  <div className="mt-4">
                      <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-navy-700 flex items-center gap-1"><BarChart2 size={14}/> Progresso</span>
                          <span className="font-bold text-blue-600">{project.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div 
                            className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
                            style={{ width: `${project.progress}%` }}
                          ></div>
                      </div>
                  </div>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
                 <p className="text-xs text-gray-500 text-center">
                     ID: {project.id}
                 </p>
            </div>
          </div>
        ))}

        {/* Empty State Helper -> Opens Import Modal */}
        <button 
            type="button"
            onClick={(e) => { e.preventDefault(); setIsImportModalOpen(true); }}
            className="border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center p-6 text-gray-400 hover:text-teal-600 hover:border-teal-400 hover:bg-teal-50 transition-all min-h-[300px] group"
        >
            <Download size={48} className="mb-2 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Importar de Orçamento</span>
            <span className="text-xs text-gray-400 mt-1">Gerar Obra Automática</span>
        </button>
      </div>

      {/* Manual Create/Edit Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
              <div className="bg-white rounded-lg shadow-2xl w-full max-w-md p-6 animate-fade-in">
                  <div className="flex justify-between items-center mb-4 border-b pb-2">
                      <h3 className="text-lg font-bold text-navy-900">
                          {editingId ? 'Editar Obra' : 'Cadastrar Manualmente'}
                      </h3>
                      <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-red-500">
                          <X size={20} />
                      </button>
                  </div>
                  <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Obra</label>
                          <input 
                              required
                              type="text" 
                              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-black"
                              placeholder="Ex: Residencial Vila Verde"
                              value={formData.name}
                              onChange={(e) => setFormData({...formData, name: e.target.value})}
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                          <input 
                              required
                              type="text" 
                              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-black"
                              placeholder="Ex: Construtora ABC"
                              value={formData.client}
                              onChange={(e) => setFormData({...formData, client: e.target.value})}
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
                          <input 
                              type="text" 
                              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-black"
                              placeholder="Ex: Rua das Flores, 123"
                              value={formData.address}
                              onChange={(e) => setFormData({...formData, address: e.target.value})}
                          />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Data de Início</label>
                              <input 
                                  required
                                  type="date" 
                                  className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-black"
                                  value={formData.startDate}
                                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                              <select 
                                  className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-black"
                                  value={formData.status}
                                  onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                              >
                                  <option value="Planejamento">Planejamento</option>
                                  <option value="Em Andamento">Em Andamento</option>
                                  <option value="Pausado">Pausado</option>
                                  <option value="Concluído">Concluído</option>
                              </select>
                          </div>
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Progresso (%)</label>
                          <div className="flex items-center gap-2">
                              <input 
                                  type="range" 
                                  min="0" 
                                  max="100" 
                                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                  value={formData.progress}
                                  onChange={(e) => setFormData({...formData, progress: Number(e.target.value)})}
                              />
                              <span className="w-12 text-center font-bold text-navy-700 border border-gray-300 rounded bg-white">{formData.progress}%</span>
                          </div>
                      </div>

                      <div className="flex justify-end pt-4">
                          <button 
                              type="submit"
                              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium flex justify-center items-center gap-2 transition-all"
                          >
                              <Save size={18} />
                              {editingId ? 'Salvar Alterações' : 'Criar Obra'}
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm" onClick={() => setIsImportModalOpen(false)}>
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg p-6 animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h3 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                    <Download size={20} className="text-teal-600"/>
                    Importar de Orçamentos Salvos
                </h3>
                <button type="button" onClick={() => setIsImportModalOpen(false)} className="text-gray-400 hover:text-red-500">
                    <X size={20} />
                </button>
            </div>
            
            <div className="max-h-[400px] overflow-y-auto">
               {availableProspects.length === 0 ? (
                   <div className="p-8 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-lg">
                       <FileText size={40} className="mx-auto mb-2 opacity-30"/>
                       <p>Nenhum orçamento salvo disponível para importação.</p>
                       <p className="text-xs mt-1">Verifique se já foram aprovados ou crie um novo na aba Criar Orçamento.</p>
                   </div>
               ) : (
                   <div className="space-y-3">
                       {availableProspects.map(prospect => (
                           <div key={prospect.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors flex justify-between items-center group">
                               <div>
                                   <h4 className="font-bold text-navy-900">{prospect.name}</h4>
                                   <p className="text-sm text-gray-500">{prospect.client}</p>
                                   <span className={`text-[10px] px-2 py-0.5 rounded-full border mt-1 inline-block ${prospect.status === 'Fechado' || prospect.status === 'Convertido em Obra' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-yellow-50 text-yellow-600 border-yellow-100'}`}>
                                       {prospect.status}
                                   </span>
                               </div>
                               <button 
                                   type="button"
                                   onClick={(e) => handleImport(e, prospect.id)}
                                   disabled={importingId === prospect.id}
                                   className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded text-sm font-medium flex items-center gap-1 shadow-sm disabled:opacity-50"
                               >
                                   {importingId === prospect.id ? (
                                     <Loader2 size={14} className="animate-spin" />
                                   ) : (
                                     <CheckCircle size={14} /> 
                                   )}
                                   Importar
                               </button>
                           </div>
                       ))}
                   </div>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Works;
