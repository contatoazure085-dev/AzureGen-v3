import React from 'react';
import { Project, Worker, Debt } from '../types';
import { 
  TrendingUp, 
  AlertCircle, 
  Hammer, 
  Clock 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  projects: Project[];
  workers: Worker[];
  debts: Debt[];
}

const Dashboard: React.FC<DashboardProps> = ({ projects, workers, debts }) => {
  const totalDebt = debts.reduce((acc, d) => d.status === 'Pendente' ? acc + d.amount : acc, 0);
  const activeWorkers = workers.filter(w => w.active).length;
  const activeProjects = projects.filter(p => p.status === 'Em Andamento').length;

  const chartData = projects.map(p => ({
    name: p.name,
    progress: p.progress
  }));

  const StatCard = ({ title, value, sub, icon: Icon, color }: any) => (
    <div className="bg-white rounded-lg shadow-sm p-6 border-l-4" style={{ borderLeftColor: color }}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-gray-500 uppercase font-semibold tracking-wider">{title}</p>
          <h3 className="text-3xl font-bold text-navy-900 mt-2">{value}</h3>
          <p className="text-xs text-gray-400 mt-1">{sub}</p>
        </div>
        <div className={`p-3 rounded-full opacity-10`} style={{ backgroundColor: color }}>
          <Icon size={24} color={color} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-navy-900">Visão Geral</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Obras Ativas" 
          value={activeProjects} 
          sub={`${projects.length} Total Registrados`} 
          icon={Hammer} 
          color="#3b82f6" 
        />
        <StatCard 
          title="Equipe em Campo" 
          value={activeWorkers} 
          sub="Colaboradores Ativos" 
          icon={TrendingUp} 
          color="#10b981" 
        />
        <StatCard 
          title="Dívidas Pendentes" 
          value={`R$ ${totalDebt.toLocaleString('pt-BR')}`} 
          sub="Vencimento próximo" 
          icon={AlertCircle} 
          color="#ef4444" 
        />
        <StatCard 
          title="Próxima Entrega" 
          value="15 Dias" 
          sub="Residencial Flores" 
          icon={Clock} 
          color="#f59e0b" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-navy-800 mb-6">Progresso das Obras</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical">
                <XAxis type="number" domain={[0, 100]} />
                <YAxis dataKey="name" type="category" width={150} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#102a43', color: '#fff', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="progress" fill="#334e68" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.progress === 100 ? '#10b981' : '#334e68'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-navy-800 mb-4">Últimas Atividades</h3>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center space-x-3 pb-3 border-b border-gray-100 last:border-0">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-navy-900">Compra de Material Aprovada</p>
                  <p className="text-xs text-gray-500">Obra Residencial Lago - Há 2h</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;