import React, { useState } from 'react';
import Layout from './components/Layout';
import Login from './components/Login';
import Budgets from './components/Budgets';
import SavedBudgets from './components/SavedBudgets';
import GenObrasAI from './components/GenObrasAI';
import GenEquipesAI from './components/GenEquipesAI';
import { 
    User, Project, Worker, DailyLog, BudgetItem, ShoppingItem, Advance, Prospect, GenScheduleTask,
    TeamMember, TeamAssignment, TeamPayment, TeamAdvance, TeamProduction
} from './types';
import { generateSmartSchedule } from './services/geminiService';

// --- Mock Initial Data ---
const INITIAL_PROJECTS: Project[] = [];
const INITIAL_PROSPECTS: Prospect[] = [];
const INITIAL_WORKERS: Worker[] = [];
const INITIAL_BUDGET_ITEMS: BudgetItem[] = [];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState('prospects');
  
  // Global State
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [prospects, setProspects] = useState<Prospect[]>(INITIAL_PROSPECTS);
  
  // States kept for stability (Legacy Data Layer)
  const [workers, setWorkers] = useState<Worker[]>(INITIAL_WORKERS);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [advances, setAdvances] = useState<Advance[]>([]);
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);

  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(INITIAL_BUDGET_ITEMS);

  // NEW: Global State for Gen Obras AI Schedules
  const [aiSchedules, setAiSchedules] = useState<Record<string, GenScheduleTask[]>>({});
  const [isGeneratingSchedule, setIsGeneratingSchedule] = useState(false);

  // NEW: Global State for Gen Equipes AI
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [teamAssignments, setTeamAssignments] = useState<TeamAssignment[]>([]);
  const [teamPayments, setTeamPayments] = useState<TeamPayment[]>([]);
  const [teamAdvances, setTeamAdvances] = useState<TeamAdvance[]>([]);
  const [teamProductions, setTeamProductions] = useState<TeamProduction[]>([]);

  // Navigation State
  const [editingProspectId, setEditingProspectId] = useState<string | null>(null);

  const handleAddProspect = (prospect: Prospect) => {
      setProspects(prev => [...prev, prospect]);
  };

  // Auto-generate Schedule on Save
  const handleSaveBudget = async (prospectId: string) => {
      setIsGeneratingSchedule(true);
      try {
          const items = budgetItems.filter(i => i.projectId === prospectId);
          
          if (items.length > 0) {
              console.log(`Auto-generating schedule for budget: ${prospectId}`);
              const generatedTasks = await generateSmartSchedule(items);
              
              const tasksWithId = generatedTasks.map(t => ({ 
                  ...t, 
                  projectId: prospectId 
              } as GenScheduleTask));

              setAiSchedules(prev => ({
                  ...prev,
                  [prospectId]: tasksWithId
              }));
              
              alert("Orçamento salvo e Cronograma Gen Obras AI gerado automaticamente!");
          } else {
              alert("Orçamento salvo! Adicione itens para gerar o cronograma automático.");
          }
      } catch (error) {
          console.error("Error auto-generating schedule:", error);
          alert("Orçamento salvo, mas houve um erro ao gerar o cronograma automático.");
      } finally {
          setIsGeneratingSchedule(false);
      }
  };

  const handleViewBudget = (id: string) => {
      setEditingProspectId(id);
      setCurrentPage('prospects');
  };

  // Converts Saved Prospect to Active Project
  const handleApproveBudget = async (prospectId: string): Promise<void> => {
      console.log("Iniciando handleApproveBudget", prospectId);
      return new Promise((resolve, reject) => {
          try {
              const prospect = prospects.find(p => p.id === prospectId);
              if (!prospect) {
                throw new Error("Prospecção não encontrada.");
              }

              setProspects(prev => prev.map(p => p.id === prospectId ? { ...p, status: 'Convertido em Obra' } : p));
              
              const newProject: Project = {
                  id: prospect.id,
                  name: prospect.name,
                  client: prospect.client,
                  address: prospect.address,
                  status: 'Planejamento',
                  progress: 0,
                  startDate: new Date().toISOString().split('T')[0]
              };
              
              if (!projects.find(p => p.id === newProject.id)) {
                  console.log("Criando nova obra:", newProject);
                  setProjects(prev => [...prev, newProject]);
                  alert("Obra criada com sucesso! O cronograma já está disponível no Gen Obras AI.");
                  resolve();
              } else {
                 alert("Esta obra já existe.");
                 resolve();
              }
          } catch (error) {
              console.error("Erro ao aprovar orçamento:", error);
              alert("Ocorreu um erro ao processar a aprovação.");
              reject(error);
          }
      });
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'prospects': 
        return <Budgets 
                  prospects={prospects} 
                  items={budgetItems} 
                  setItems={setBudgetItems} 
                  onAddProspect={handleAddProspect} 
                  onSaveBudget={handleSaveBudget}
                  initialProspectId={editingProspectId}
                  isGenerating={isGeneratingSchedule}
                />;
      case 'saved-budgets': 
        return <SavedBudgets 
                  prospects={prospects}
                  items={budgetItems}
                  onApproveBudget={handleApproveBudget}
                  onViewBudget={handleViewBudget}
                />;
      case 'gen-obras-ai':
        return <GenObrasAI 
                  projects={projects}
                  prospects={prospects}
                  budgetItems={budgetItems}
                  aiSchedules={aiSchedules}
                  setAiSchedules={setAiSchedules}
                />;
      case 'gen-equipes-ai':
        return <GenEquipesAI
                  projects={projects}
                  members={teamMembers}
                  setMembers={setTeamMembers}
                  assignments={teamAssignments}
                  setAssignments={setTeamAssignments}
                  payments={teamPayments}
                  setPayments={setTeamPayments}
                  advances={teamAdvances}
                  setAdvances={setTeamAdvances}
                  productions={teamProductions}
                  setProductions={setTeamProductions}
                />;
      default:
        return <Budgets 
                  prospects={prospects} 
                  items={budgetItems} 
                  setItems={setBudgetItems} 
                  onAddProspect={handleAddProspect} 
                  onSaveBudget={handleSaveBudget}
                  initialProspectId={editingProspectId}
                  isGenerating={isGeneratingSchedule}
                />;
    }
  };

  return (
    <Layout 
      currentPage={currentPage} 
      onNavigate={(page) => {
        setCurrentPage(page);
        if (page !== 'prospects') setEditingProspectId(null);
      }} 
      onLogout={() => setUser(null)}
      userName={user.name}
    >
      {renderPage()}
    </Layout>
  );
};

export default App;