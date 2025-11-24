import React, { useState, useEffect } from 'react';
import { Project, TechnicalVisit } from '../types';
import { Plus, MapPin, Cloud, Sun, CloudRain, Camera, Trash2, Image as ImageIcon } from 'lucide-react';

interface TechnicalVisitsProps {
  projects: Project[];
  visits: TechnicalVisit[];
  setVisits: React.Dispatch<React.SetStateAction<TechnicalVisit[]>>;
}

const TechnicalVisits: React.FC<TechnicalVisitsProps> = ({ projects, visits, setVisits }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  
  // Auto-select first project
  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const [newVisit, setNewVisit] = useState<Partial<TechnicalVisit>>({
    date: new Date().toISOString().split('T')[0],
    visitorName: 'Eng. Responsável',
    observations: '',
    weather: 'Ensolarado',
    photos: []
  });

  const projectVisits = visits.filter(v => v.projectId === selectedProjectId);

  const handleAddVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newVisit.observations) {
        const visit: TechnicalVisit = {
            id: Date.now().toString(),
            projectId: selectedProjectId,
            date: newVisit.date!,
            visitorName: newVisit.visitorName!,
            observations: newVisit.observations!,
            weather: newVisit.weather as any,
            photos: newVisit.photos || []
        };
        setVisits([visit, ...visits]);
        setNewVisit({ 
            date: new Date().toISOString().split('T')[0], 
            visitorName: 'Eng. Responsável', 
            observations: '', 
            weather: 'Ensolarado',
            photos: []
        });
    }
  };

  const handleDeleteVisit = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      if(window.confirm('Tem certeza que deseja apagar este registro?')) {
          setVisits(prev => prev.filter(v => v.id !== id));
      }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
        Array.from(files).forEach((file: File) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewVisit(prev => ({
                    ...prev,
                    photos: [...(prev.photos || []), reader.result as string]
                }));
            };
            reader.readAsDataURL(file);
        });
    }
  };

  const WeatherIcon = ({ type }: { type: string }) => {
      switch(type) {
          case 'Ensolarado': return <Sun size={16} className="text-orange-500"/>;
          case 'Chuvoso': return <CloudRain size={16} className="text-blue-500"/>;
          default: return <Cloud size={16} className="text-gray-500"/>;
      }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
            {/* NEW AG.O LOGO - RDO HEADER */}
            <div className="flex items-baseline select-none mr-2">
                <span className="text-3xl font-black text-navy-900 tracking-tighter">AG</span>
                <span className="text-3xl font-black text-[#3B82F6] tracking-tighter">.O</span>
            </div>
            Relatório Diário de Obra (RDO)
          </h2>
        </div>
        
        <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded border border-gray-200">
          <span className="text-sm font-medium text-gray-700">Obra:</span>
          <select 
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="bg-white border border-gray-300 text-navy-900 font-bold focus:ring-0 cursor-pointer p-1 rounded"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Form Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm border-t-4 border-[#4D5156] h-fit">
            <h3 className="font-bold text-navy-800 mb-4">Nova Visita Técnica</h3>
            <form onSubmit={handleAddVisit} className="space-y-4">
                <div>
                    <label className="block text-xs text-gray-500 mb-1">Data da Visita</label>
                    <input 
                        type="date" 
                        className="w-full border border-gray-300 p-2 rounded text-sm bg-white text-black"
                        value={newVisit.date}
                        onChange={e => setNewVisit({...newVisit, date: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-xs text-gray-500 mb-1">Responsável</label>
                    <input 
                        type="text" 
                        className="w-full border border-gray-300 p-2 rounded text-sm bg-white text-black"
                        value={newVisit.visitorName}
                        onChange={e => setNewVisit({...newVisit, visitorName: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-xs text-gray-500 mb-1">Condição Climática</label>
                    <div className="flex gap-2">
                        {['Ensolarado', 'Nublado', 'Chuvoso'].map(w => (
                            <button
                                type="button"
                                key={w}
                                onClick={() => setNewVisit({...newVisit, weather: w as any})}
                                className={`flex-1 py-2 text-xs rounded border transition-colors ${newVisit.weather === w ? 'bg-gray-200 border-gray-500 text-navy-900' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                            >
                                {w}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="block text-xs text-gray-500 mb-1">Anexar Fotos</label>
                    <div className="border border-gray-300 border-dashed p-4 rounded bg-gray-50 text-center">
                        <input 
                            type="file" 
                            id="photo-upload" 
                            multiple 
                            accept="image/*"
                            className="hidden"
                            onChange={handlePhotoUpload}
                        />
                        <label htmlFor="photo-upload" className="cursor-pointer flex flex-col items-center text-gray-500 hover:text-blue-600">
                            <Camera size={24} />
                            <span className="text-xs mt-1">Clique para adicionar fotos</span>
                        </label>
                    </div>
                    {newVisit.photos && newVisit.photos.length > 0 && (
                        <div className="mt-2 grid grid-cols-4 gap-2">
                            {newVisit.photos.map((photo, idx) => (
                                <img key={idx} src={photo} alt="preview" className="w-full h-12 object-cover rounded border" />
                            ))}
                        </div>
                    )}
                </div>
                <div>
                    <label className="block text-xs text-gray-500 mb-1">Observações / Ocorrências</label>
                    <textarea 
                        className="w-full border border-gray-300 p-2 rounded text-sm bg-white text-black"
                        rows={4}
                        placeholder="Descreva o progresso, problemas encontrados e atividades realizadas..."
                        value={newVisit.observations}
                        onChange={e => setNewVisit({...newVisit, observations: e.target.value})}
                    ></textarea>
                </div>
                <button type="submit" className="w-full bg-[#4D5156] hover:bg-gray-700 text-white py-2 rounded font-medium transition-colors flex items-center justify-center gap-2">
                    <Plus size={18} /> Registrar Visita
                </button>
            </form>
        </div>

        {/* Feed Section */}
        <div className="md:col-span-2 space-y-4">
            {projectVisits.length === 0 ? (
                <div className="bg-gray-50 rounded-lg p-8 text-center border border-dashed border-gray-300">
                    <MapPin size={40} className="mx-auto text-gray-300 mb-2" />
                    <p className="text-gray-500">Nenhuma visita registrada para esta obra.</p>
                </div>
            ) : (
                projectVisits.map(visit => (
                    <div key={visit.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative group">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                <div className="bg-gray-100 p-2 rounded-full text-navy-700 font-bold text-xs flex flex-col items-center w-12">
                                    <span>{new Date(visit.date).getDate()}</span>
                                    <span className="text-[10px] uppercase">{new Date(visit.date).toLocaleString('pt-BR', { month: 'short' }).replace('.', '')}</span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-navy-900">{visit.visitorName}</h4>
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                        <WeatherIcon type={visit.weather} />
                                        <span>{visit.weather}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    type="button"
                                    onClick={(e) => handleDeleteVisit(e, visit.id)}
                                    className="text-gray-400 hover:text-red-500"
                                    title="Excluir"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </div>
                        <p className="text-gray-700 text-sm whitespace-pre-line pl-14 border-l-2 border-gray-100">
                            {visit.observations}
                        </p>
                        
                        {/* Photo Gallery */}
                        {visit.photos && visit.photos.length > 0 && (
                            <div className="mt-4 pl-14 flex gap-2 overflow-x-auto pb-2">
                                {visit.photos.map((photo, idx) => (
                                    <div key={idx} className="w-24 h-24 flex-shrink-0 rounded border border-gray-200 overflow-hidden relative group/img">
                                        <img src={photo} alt={`RDO-${idx}`} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
      </div>
    </div>
  );
};

export default TechnicalVisits;