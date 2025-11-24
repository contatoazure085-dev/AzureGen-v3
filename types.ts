

export interface User {
  username: string;
  name: string;
  role: string;
}

export interface Prospect {
  id: string;
  name: string;
  client: string;
  address?: string;
  date: string;
  status: 'Em Negociação' | 'Fechado' | 'Perdido' | 'Convertido em Obra';
}

export interface Project {
  id: string;
  name: string;
  client: string;
  address?: string;
  status: 'Planejamento' | 'Em Andamento' | 'Concluído' | 'Pausado';
  progress: number;
  startDate: string;
}

export type BudgetCategory = 
  | 'Serviços Preliminares' 
  | 'Fundação' 
  | 'Estrutura' 
  | 'Alvenaria' 
  | 'Elétrica' 
  | 'Hidráulica' 
  | 'Acabamento' 
  | 'Pintura' 
  | 'Outros';

export interface BudgetItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  unit: string; // e.g., m², un, kg
  category: BudgetCategory;
  projectId: string; // Serves for both ProjectID and ProspectID
}

export interface Budget {
  id: string;
  projectId: string;
  items: BudgetItem[];
  total: number;
  createdAt: string;
}

// Legacy Worker types kept for stability of old references if any, 
// though GenEquipesAI uses TeamMember below.
export enum WorkerRole {
  PEDREIRO = 'Pedreiro',
  PINTOR = 'Pintor',
  AJUDANTE = 'Ajudante',
  ELETRICISTA = 'Eletricista',
  ENCANADOR = 'Encanador',
  MESTRE_DE_OBRAS = 'Mestre de Obras',
  CARPINTEIRO = 'Carpinteiro'
}

export interface Worker {
  id: string;
  name: string;
  role: WorkerRole;
  dailyRate: number;
  active: boolean;
}

export interface DailyLog {
  id: string;
  workerId: string;
  projectId: string;
  date: string;
  hoursWorked: number;
  paid: boolean;
}

export interface Advance {
  id: string;
  workerId: string;
  amount: number;
  date: string;
  description: string;
}

export interface ShoppingItem {
  id: string;
  projectId: string;
  name: string;
  quantity: number;
  unit: string; // un, cx, kg
  category: string;
  status: 'Pendente' | 'Comprado';
}

export interface Debt {
  id: string;
  description: string;
  amount: number;
  dueDate: string;
  interestRate: number;
  creditor: string;
  status: 'Pendente' | 'Pago';
}

export interface TechnicalVisit {
  id: string;
  projectId: string;
  date: string;
  visitorName: string;
  observations: string;
  weather: 'Ensolarado' | 'Nublado' | 'Chuvoso';
  photos: string[];
}

// --- GEN OBRAS AI TYPES ---

export interface GenScheduleTask {
  id: string;
  projectId: string;
  name: string;
  category: string;
  
  // Planning
  plannedStart: string;
  plannedEnd: string;
  duration: number;
  dependencies?: string[]; // IDs of tasks that must finish before this starts
  
  // Execution
  realStart?: string;
  realEnd?: string;
  progress: number; // 0-100
  status: 'Pendente' | 'Em Andamento' | 'Concluído' | 'Atrasado' | 'Adiantado';
  
  // AI Analysis
  aiObservation?: string;
  riskLevel?: 'Baixo' | 'Médio' | 'Alto';
}

export interface GenAiReport {
  id: string;
  projectId: string;
  generatedAt: string;
  physicalProgress: number;
  plannedProgress: number;
  delayDays: number;
  riskAnalysis: string;
  recommendations: string[];
  criticalPath?: string[];
}

export interface ScheduleItem {
  id: string;
  projectId: string;
  taskName: string;
  category: string;
  startDate: string;
  endDate: string;
  status: 'Pendente' | 'Em Andamento' | 'Concluído' | 'Atrasado';
  physicalWeight: number;
  progress: number;
}

// --- GEN EQUIPES AI TYPES (NEW MODULE) ---

export type TeamRole = 
  | 'Pedreiro' 
  | 'Pintor' 
  | 'Ajudante' 
  | 'Eletricista' 
  | 'Encanador' 
  | 'Carpinteiro' 
  | 'Mestre de Obras' 
  | 'Terceirizado' 
  | 'Engenheiro'
  | 'Outros';

export interface TeamMember {
  id: string;
  name: string;
  role: TeamRole;
  type: 'CLT' | 'Diarista' | 'Terceirizado' | 'Empreiteiro';
  dailyRate: number; // Custo por dia
  phone?: string;
  notes?: string;
  status: 'Ativo' | 'Inativo' | 'Demitido';
  productivityScore?: number; // 0-100 calculated by AI
}

export interface TeamAssignment {
  id: string;
  memberId: string;
  projectId: string;
  startDate: string;
  endDate?: string;
  roleOnProject?: string;
}

export interface TeamProduction {
  id: string;
  memberId: string;
  projectId: string;
  date: string;
  description: string; // ex: "30m² reboco"
  quantity: number;
  unit: string;
  qualityScore?: number; // 1-5
}

export interface TeamPayment {
  id: string;
  memberId: string;
  projectId: string;
  amount: number;
  date: string;
  type: 'Diária' | 'Salário' | 'Medição' | 'Rescisão';
  description?: string;
}

export interface TeamAdvance {
  id: string;
  memberId: string;
  amount: number;
  date: string;
  description: string;
  deducted: boolean; // se já foi descontado do pagamento
}

export interface TeamAIReport {
  id: string;
  projectId?: string; // Pode ser geral ou por obra
  generatedAt: string;
  productivityAnalysis: string;
  costProjection: string;
  recommendations: string[]; // "Manter João", "Demitir José"
  teamHealth: 'Ótima' | 'Boa' | 'Crítica';
}