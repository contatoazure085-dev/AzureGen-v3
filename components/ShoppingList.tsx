
import React, { useState, useEffect } from 'react';
import { Project, ShoppingItem } from '../types';
import { ShoppingCart, Plus, Check, Filter, Trash2, Building2 } from 'lucide-react';

interface ShoppingListProps {
  projects: Project[];
  shoppingItems: ShoppingItem[];
  setShoppingItems: React.Dispatch<React.SetStateAction<ShoppingItem[]>>;
}

const ShoppingList: React.FC<ShoppingListProps> = ({ projects, shoppingItems, setShoppingItems }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [filter, setFilter] = useState<'all' | 'pending' | 'bought'>('all');
  
  // Auto-select first project
  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const [newItem, setNewItem] = useState<Partial<ShoppingItem>>({
      name: '', quantity: 1, unit: 'un', category: 'Material'
  });

  const filteredItems = shoppingItems.filter(i => {
      const matchesProject = i.projectId === selectedProjectId;
      if (!matchesProject) return false;

      if (filter === 'pending') return i.status === 'Pendente';
      if (filter === 'bought') return i.status === 'Comprado';
      return true;
  });

  const handleAddItem = (e: React.FormEvent) => {
      e.preventDefault();
      if (newItem.name && selectedProjectId) {
          const item: ShoppingItem = {
              id: Date.now().toString(),
              projectId: selectedProjectId,
              name: newItem.name,
              quantity: Number(newItem.quantity),
              unit: newItem.unit || 'un',
              category: newItem.category || 'Material',
              status: 'Pendente'
          };
          setShoppingItems(prev => [...prev, item]);
          setNewItem({ name: '', quantity: 1, unit: 'un', category: 'Material' });
      }
  };

  const handleDeleteItem = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      if(window.confirm('Deseja remover este item da lista?')) {
          setShoppingItems(prev => prev.filter(i => i.id !== id));
      }
  };

  const toggleStatus = (id: string) => {
      setShoppingItems(prev => prev.map(i => i.id === id ? { ...i, status: i.status === 'Pendente' ? 'Comprado' : 'Pendente' } : i));
  };

  const selectedProjectName = projects.find(p => p.id === selectedProjectId)?.name || 'Obra Selecionada';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
            <ShoppingCart className="text-blue-600" />
            Lista de Compras
          </h2>
        </div>
        
        <div className="flex items-center space-x-2 bg-navy-50 p-2 rounded border border-gray-200">
          <span className="text-sm font-medium text-navy-700">Filtrar por Obra:</span>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Item Form */}
          <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-sm h-fit">
              <h3 className="font-bold text-navy-800 mb-4 flex items-center gap-2">
                  <Plus size={18} /> Adicionar Item à Obra:
              </h3>
              <div className="mb-4 text-xs font-bold text-blue-600 bg-blue-50 p-2 rounded border border-blue-100">
                  {selectedProjectName}
              </div>

              <form onSubmit={handleAddItem} className="space-y-4">
                  <div>
                      <label className="block text-xs text-gray-500 mb-1">Item</label>
                      <input 
                        className="w-full border border-gray-300 p-2 rounded bg-white text-black" 
                        value={newItem.name}
                        onChange={e => setNewItem({...newItem, name: e.target.value})}
                        placeholder="Ex: Fio 6mm"
                      />
                  </div>
                  <div className="flex gap-2">
                      <div className="flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Qtd</label>
                          <input 
                            type="number" 
                            className="w-full border border-gray-300 p-2 rounded bg-white text-black" 
                            value={newItem.quantity}
                            onChange={e => setNewItem({...newItem, quantity: parseFloat(e.target.value)})}
                          />
                      </div>
                      <div className="w-20">
                          <label className="block text-xs text-gray-500 mb-1">Un</label>
                          <input 
                            className="w-full border border-gray-300 p-2 rounded bg-white text-black" 
                            value={newItem.unit}
                            onChange={e => setNewItem({...newItem, unit: e.target.value})}
                            placeholder="un"
                          />
                      </div>
                  </div>
                  <div>
                      <label className="block text-xs text-gray-500 mb-1">Categoria</label>
                      <select 
                        className="w-full border border-gray-300 p-2 rounded bg-white text-black"
                        value={newItem.category}
                        onChange={e => setNewItem({...newItem, category: e.target.value})}
                      >
                          <option>Material</option>
                          <option>Ferramenta</option>
                          <option>EPI</option>
                          <option>Outros</option>
                      </select>
                  </div>
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-medium flex items-center justify-center gap-2">
                      <Plus size={18} /> Adicionar à Lista
                  </button>
              </form>
          </div>

          {/* List */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                  <div className="flex gap-2">
                      <button 
                        type="button"
                        onClick={() => setFilter('all')}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filter === 'all' ? 'bg-navy-700 text-white' : 'bg-gray-100 text-gray-600'}`}
                      >
                          Todos
                      </button>
                      <button 
                        type="button"
                        onClick={() => setFilter('pending')}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filter === 'pending' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                      >
                          A Comprar
                      </button>
                      <button 
                        type="button"
                        onClick={() => setFilter('bought')}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filter === 'bought' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                      >
                          Comprados
                      </button>
                  </div>
                  <span className="text-xs text-gray-400">{filteredItems.length} itens</span>
              </div>

              <div className="divide-y divide-gray-100">
                  {filteredItems.map(item => (
                      <div key={item.id} className={`p-4 flex items-center justify-between group ${item.status === 'Comprado' ? 'bg-gray-50 opacity-70' : 'bg-white'}`}>
                          <div className="flex items-center gap-3">
                              <button 
                                type="button"
                                onClick={() => toggleStatus(item.id)}
                                className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${item.status === 'Comprado' ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 hover:border-blue-500'}`}
                              >
                                  {item.status === 'Comprado' && <Check size={14} />}
                              </button>
                              <div>
                                  <div className="flex items-center gap-2">
                                      <p className={`font-medium ${item.status === 'Comprado' ? 'line-through text-gray-500' : 'text-navy-900'}`}>
                                          {item.name}
                                      </p>
                                      <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded border border-gray-200 flex items-center gap-1">
                                          <Building2 size={8}/> {selectedProjectName}
                                      </span>
                                  </div>
                                  <p className="text-xs text-gray-500 mt-1">
                                      {item.quantity} {item.unit} • {item.category}
                                  </p>
                              </div>
                          </div>
                          <button 
                              type="button"
                              onClick={(e) => handleDeleteItem(e, item.id)}
                              className="text-gray-300 hover:text-red-500 transition-colors p-2"
                              title="Excluir"
                          >
                              <Trash2 size={16} />
                          </button>
                      </div>
                  ))}
                  {filteredItems.length === 0 && (
                      <div className="p-12 text-center text-gray-400">
                          Lista vazia para este filtro nesta obra.
                      </div>
                  )}
              </div>
          </div>
      </div>
    </div>
  );
};

export default ShoppingList;
