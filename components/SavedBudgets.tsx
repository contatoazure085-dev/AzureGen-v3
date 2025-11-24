
import React, { useState } from 'react';
import { Prospect, BudgetItem } from '../types';
import { FileText, Building2, Eye } from 'lucide-react';

interface SavedBudgetsProps {
  prospects: Prospect[];
  items: BudgetItem[];
  onApproveBudget: (id: string) => Promise<void>;
  onViewBudget: (id: string) => void;
}

const SavedBudgets: React.FC<SavedBudgetsProps> = ({ prospects, items, onApproveBudget, onViewBudget }) => {
  
  const handleView = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      onViewBudget(id);
  };

  const savedList = prospects.filter(p => p.status === 'Em Negociação' || p.status === 'Fechado');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
          <FileText className="text-blue-600" />
          Orçamentos Salvos
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {savedList.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-lg shadow-sm border border-dashed border-gray-300">
            <FileText size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Nenhum orçamento salvo encontrado.</p>
          </div>
        )}

        {savedList.map((prospect) => {
          const prospectItems = items.filter(i => i.projectId === prospect.id);
          const totalValue = prospectItems.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
          const isClosed = prospect.status === 'Fechado' || prospect.status === 'Convertido em Obra';

          return (
            <div key={prospect.id} className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow ${isClosed ? 'bg-gray-50' : ''}`}>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-navy-900">{prospect.name}</h3>
                    <p className="text-sm text-gray-500">{prospect.client}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    isClosed ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {prospect.status}
                  </span>
                </div>

                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Itens:</span>
                    <span className="font-medium">{prospectItems.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Estimado:</span>
                    <span className="font-bold text-navy-900">R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Data:</span>
                    <span className="font-medium">{new Date(prospect.date).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="mt-4">
                    <button
                        type="button"
                        onClick={(e) => handleView(e, prospect.id)}
                        className="w-full bg-navy-800 hover:bg-navy-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors text-xs"
                    >
                        <Eye size={16} />
                        Visualizar / PDF
                    </button>
                </div>
              </div>
              {isClosed && (
                  <div className="bg-green-50 px-6 py-2 border-t border-green-100 text-xs text-green-700 flex items-center gap-2">
                      <Building2 size={12} /> Obra Criada
                  </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SavedBudgets;
