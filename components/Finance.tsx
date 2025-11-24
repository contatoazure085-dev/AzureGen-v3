import React, { useState } from 'react';
import { Debt } from '../types';
import { generateDebtStrategy } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { Plus, BrainCircuit, Loader2, DollarSign, Trash2 } from 'lucide-react';

interface FinanceProps {
  debts: Debt[];
  setDebts: React.Dispatch<React.SetStateAction<Debt[]>>;
}

const Finance: React.FC<FinanceProps> = ({ debts, setDebts }) => {
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState<string | null>(null);
  const [newDebt, setNewDebt] = useState<Partial<Debt>>({
    description: '',
    amount: 0,
    dueDate: '',
    interestRate: 0,
    creditor: '',
    status: 'Pendente'
  });

  const handleAddDebt = () => {
    if (!newDebt.description || !newDebt.amount || !newDebt.dueDate) return;
    
    const debt: Debt = {
      id: Date.now().toString(),
      description: newDebt.description,
      amount: Number(newDebt.amount),
      dueDate: newDebt.dueDate,
      interestRate: Number(newDebt.interestRate),
      creditor: newDebt.creditor || 'Fornecedor',
      status: 'Pendente'
    };
    setDebts(prev => [...prev, debt]);
    setNewDebt({ description: '', amount: 0, dueDate: '', interestRate: 0, creditor: '', status: 'Pendente' });
  };

  const handleDeleteDebt = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      if(window.confirm('Deseja excluir esta conta?')) {
          setDebts(prev => prev.filter(d => d.id !== id));
      }
  };

  const handleMarkPaid = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDebts(prev => prev.map(d => d.id === id ? { ...d, status: 'Pago' } : d));
  };

  const handleGenerateStrategy = async () => {
    setLoading(true);
    const result = await generateDebtStrategy(debts);
    setStrategy(result);
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-navy-900">Gestão de Dívidas & Estratégia</h2>
        <button 
          type="button"
          onClick={handleGenerateStrategy}
          disabled={loading}
          className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg shadow-md transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : <BrainCircuit size={20} />}
          <span>Gerar Estratégia com IA</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form & List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-navy-800 mb-4">Adicionar Conta a Pagar</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input 
                type="text" 
                placeholder="Descrição (ex: Cimento Votoran)" 
                className="border border-gray-300 p-2 rounded bg-white text-black placeholder-gray-500"
                value={newDebt.description}
                onChange={e => setNewDebt({...newDebt, description: e.target.value})}
              />
              <input 
                type="number" 
                placeholder="Valor (R$)" 
                className="border border-gray-300 p-2 rounded bg-white text-black placeholder-gray-500"
                value={newDebt.amount || ''}
                onChange={e => setNewDebt({...newDebt, amount: parseFloat(e.target.value)})}
              />
              <input 
                type="date" 
                className="border border-gray-300 p-2 rounded bg-white text-black placeholder-gray-500"
                value={newDebt.dueDate}
                onChange={e => setNewDebt({...newDebt, dueDate: e.target.value})}
              />
               <input 
                type="number" 
                placeholder="Juros Mensal (%)" 
                className="border border-gray-300 p-2 rounded bg-white text-black placeholder-gray-500"
                value={newDebt.interestRate || ''}
                onChange={e => setNewDebt({...newDebt, interestRate: parseFloat(e.target.value)})}
              />
               <input 
                type="text" 
                placeholder="Credor" 
                className="border border-gray-300 p-2 rounded md:col-span-2 bg-white text-black placeholder-gray-500"
                value={newDebt.creditor}
                onChange={e => setNewDebt({...newDebt, creditor: e.target.value})}
              />
            </div>
            <button 
              type="button"
              onClick={handleAddDebt}
              className="mt-4 w-full bg-navy-700 hover:bg-navy-600 text-white py-2 rounded flex items-center justify-center space-x-2"
            >
              <Plus size={18} />
              <span>Adicionar</span>
            </button>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm overflow-hidden">
            <h3 className="text-lg font-semibold text-navy-800 mb-4">Contas Pendentes</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-navy-50 text-navy-700 text-sm uppercase">
                    <th className="p-3">Descrição</th>
                    <th className="p-3">Valor</th>
                    <th className="p-3">Vencimento</th>
                    <th className="p-3">Juros</th>
                    <th className="p-3">Ações</th>
                  </tr>
                </thead>
                <tbody className="text-sm text-gray-600">
                  {debts.filter(d => d.status === 'Pendente').map(debt => (
                    <tr key={debt.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-3">{debt.description}</td>
                      <td className="p-3 font-medium text-navy-900">R$ {debt.amount.toFixed(2)}</td>
                      <td className="p-3">{new Date(debt.dueDate).toLocaleDateString()}</td>
                      <td className="p-3 text-red-500">{debt.interestRate}%</td>
                      <td className="p-3 flex space-x-2">
                        <button 
                          type="button"
                          onClick={(e) => handleMarkPaid(e, debt.id)}
                          className="text-green-600 hover:text-green-800 text-xs font-bold border border-green-200 px-2 py-1 rounded"
                        >
                          Pagar
                        </button>
                        <button 
                          type="button"
                          onClick={(e) => handleDeleteDebt(e, debt.id)}
                          className="text-red-500 hover:bg-red-50 p-1 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {debts.filter(d => d.status === 'Pendente').length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-gray-400">Nenhuma dívida pendente.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Strategy Display */}
        <div className="lg:col-span-1">
          <div className="bg-gradient-to-br from-navy-900 to-navy-800 text-white p-6 rounded-lg shadow-xl h-full">
            <div className="flex items-center space-x-3 mb-4 border-b border-white/10 pb-4">
              <BrainCircuit className="text-purple-400" size={24} />
              <h3 className="text-lg font-bold">Estratégia Financeira</h3>
            </div>
            
            <div className="prose prose-invert prose-sm max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {strategy ? (
                <ReactMarkdown>{strategy}</ReactMarkdown>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-navy-300 text-center">
                  <DollarSign size={48} className="mb-4 opacity-20" />
                  <p>Adicione suas contas e clique em "Gerar Estratégia" para receber uma análise do Gemini AI.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Finance;