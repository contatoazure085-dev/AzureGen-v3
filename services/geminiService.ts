import { GoogleGenAI, Type } from "@google/genai";
import { BudgetItem, ScheduleItem, GenScheduleTask, GenAiReport, TeamMember, TeamProduction, TeamPayment } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to clean JSON text from Markdown code blocks
const cleanJsonText = (text: string): string => {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

export const analyzeBudget = async (items: any[]): Promise<string> => {
    try {
        const itemsStr = JSON.stringify(items);
        const prompt = `
        Analise esta lista de itens de orçamento para uma obra:
        ${itemsStr}

        Identifique possíveis inconsistências de preço (mercado brasileiro) e sugira economias. Seja breve.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text || "Sem análise disponível.";
    } catch (error) {
        console.error(error);
        return "Erro na análise de orçamento.";
    }
}

// NEW: Generate Budget from Description
export const generateBudgetFromText = async (description: string): Promise<BudgetItem[]> => {
  try {
    const prompt = `
      Você é um engenheiro orçamentista experiente. 
      Com base na descrição da obra abaixo, gere uma lista de itens de orçamento estimada.
      
      Descrição: "${description}"

      Regras:
      1. Gere uma estimativa de preço unitário baseada no mercado brasileiro.
      2. Separe de forma automática os serviços de acordo com as respectivas etapas de obra, atribuindo a categoria correta para cada item.
      3. Classifique rigorosamente cada item em uma das categorias: 'Serviços Preliminares', 'Fundação', 'Estrutura', 'Alvenaria', 'Elétrica', 'Hidráulica', 'Acabamento', 'Pintura', 'Outros'.
      4. Ordene a lista cronologicamente de acordo com a execução da obra (ex: Preliminares antes de Acabamento).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              quantity: { type: Type.NUMBER },
              unitPrice: { type: Type.NUMBER },
              unit: { type: Type.STRING },
              category: { 
                type: Type.STRING,
                description: "Uma destas: 'Serviços Preliminares', 'Fundação', 'Estrutura', 'Alvenaria', 'Elétrica', 'Hidráulica', 'Acabamento', 'Pintura', 'Outros'"
              },
            },
            required: ['description', 'quantity', 'unitPrice', 'unit', 'category'],
          },
        },
      }
    });

    const text = response.text;
    if (!text) return [];
    
    // Parse JSON with cleaning
    const cleanedText = cleanJsonText(text);
    const items = JSON.parse(cleanedText);
    
    // Add IDs
    return items.map((item: any) => ({ ...item, id: Math.random().toString(36).substr(2, 9) }));
  } catch (error) {
    console.error("Error generating budget:", error);
    return [];
  }
};

// NEW: Generate SEINFRA Budget Automatically
export const generateSeinfraBudgetFromText = async (description: string): Promise<BudgetItem[]> => {
  try {
    const prompt = `
      Você é um orçamentista especialista na Tabela SEINFRA-CE (Secretaria de Infraestrutura do Ceará).
      
      Tarefa: Ler a descrição do escopo abaixo e gerar automaticamente um orçamento completo selecionando EXCLUSIVAMENTE composições da tabela oficial SEINFRA-CE.

      Escopo: "${description}"

      Regras Rígidas:
      1. Prioridade TOTAL para códigos da SEINFRA-CE (Geralmente iniciados por 'C' seguido de números, ex: C0073).
      2. Use a descrição exata da tabela oficial.
      3. Interprete os quantitativos do texto (ex: "100m de muro" -> calcular a alvenaria, reboco e pintura para essa área). Se não houver dimensão exata, estime uma quantidade padrão técnica.
      4. Para a descrição do item, NÃO inclua o prefixo [CODIGO]. Use apenas a descrição do serviço.
      5. Use preços unitários compatíveis com a tabela SEINFRA-CE (com encargos sociais).
      6. Categorize corretamente cada item.

      Retorne um JSON Array.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              quantity: { type: Type.NUMBER },
              unitPrice: { type: Type.NUMBER },
              unit: { type: Type.STRING },
              category: { type: Type.STRING },
            },
            required: ['description', 'quantity', 'unitPrice', 'unit', 'category'],
          },
        },
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const cleanedText = cleanJsonText(text);
    const items = JSON.parse(cleanedText);
    
    return items.map((item: any) => ({ ...item, id: Math.random().toString(36).substr(2, 9) }));
  } catch (error) {
    console.error("Error generating SEINFRA auto budget:", error);
    return [];
  }
};

// NEW: Generate BaseFOR Budget Automatically
export const generateBaseForBudgetFromText = async (description: string): Promise<BudgetItem[]> => {
  try {
    const prompt = `
      Você é um orçamentista especializado no mercado da construção civil de Fortaleza, Ceará (BaseFOR).
      
      Tarefa: Gerar um orçamento estimado com base em valores de mercado praticados em Fortaleza (BaseFOR), considerando mão de obra e materiais locais.

      Escopo: "${description}"

      Regras:
      1. Use preços de mercado atuais de Fortaleza/CE.
      2. Utilize descrições técnicas claras e usuais no mercado local.
      3. Interprete os quantitativos do texto. Se não houver dimensão exata, estime uma quantidade padrão técnica.
      4. Para a descrição do item, NÃO inclua o prefixo [BaseFOR]. Use apenas a descrição limpa do serviço.
      5. Categorize corretamente cada item (ex: 'Serviços Preliminares', 'Alvenaria', etc.).

      Retorne um JSON Array.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              quantity: { type: Type.NUMBER },
              unitPrice: { type: Type.NUMBER },
              unit: { type: Type.STRING },
              category: { type: Type.STRING },
            },
            required: ['description', 'quantity', 'unitPrice', 'unit', 'category'],
          },
        },
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const cleanedText = cleanJsonText(text);
    const items = JSON.parse(cleanedText);
    
    return items.map((item: any) => ({ ...item, id: Math.random().toString(36).substr(2, 9) }));
  } catch (error) {
    console.error("Error generating BaseFOR auto budget:", error);
    return [];
  }
};

// NEW: Search SEINFRA Items
export const searchSeinfraItems = async (query: string): Promise<any[]> => {
  try {
    const prompt = `
      Atue como um sistema de busca especializado na Tabela SEINFRA-CE (Ceará).
      Pesquise por itens de construção civil relacionados ao termo: "${query}".
      
      Diretrizes:
      - Busque correspondências na base SEINFRA-CE (Códigos tipo Cxxxx).
      - Retorne uma lista com 5 a 10 itens mais relevantes.
      - Inclua o código de referência, a descrição técnica exata, a unidade e o preço unitário estimado (SEINFRA-CE com encargos).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              code: { type: Type.STRING },
              description: { type: Type.STRING },
              unit: { type: Type.STRING },
              unitPrice: { type: Type.NUMBER },
            },
            required: ['code', 'description', 'unit', 'unitPrice'],
          },
        },
      }
    });

    const text = response.text;
    if (!text) return [];

    const cleanedText = cleanJsonText(text);
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Error searching SEINFRA:", error);
    return [];
  }
};

// NEW: Optimize Budget for Competitiveness
export const optimizeBudgetForCompetitiveness = async (items: BudgetItem[]): Promise<{
  optimizedItems: { id: string, newUnitPrice: number, reasoning: string }[],
  strategicSummary: string
}> => {
  try {
    // Send minimal data to save tokens
    const simplifiedItems = items.map(i => ({ id: i.id, desc: i.description, price: i.unitPrice, qty: i.quantity }));
    const itemsStr = JSON.stringify(simplifiedItems);

    const prompt = `
      Atue como um Estrategista de Licitações e Orçamentos de Obras.
      
      OBJETIVO: Analisar o orçamento abaixo e ajustar os preços para GANHAR DA CONCORRÊNCIA em uma licitação ou proposta privada, MAS garantindo que o lucro da obra não seja comprometido (ou seja, corte excessos, ajuste produtividade, mas não coloque preço inexequível).

      Orçamento Atual: ${itemsStr}

      AÇÃO:
      1. Analise cada item. Se o preço parecer acima da média de mercado competitiva, sugira um novo preço otimizado (levemente menor, margem mais apertada mas segura).
      2. Se o preço já estiver no limite ou baixo, mantenha-o (novo preço = preço atual).
      3. Forneça uma justificativa curta para a estratégia geral.

      RETORNO JSON:
      - optimizedItems: Array com { id, newUnitPrice, reasoning }.
      - strategicSummary: Texto resumindo a estratégia adotada (ex: "Redução de 5% em acabamentos onde a margem é maior...").
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            optimizedItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  newUnitPrice: { type: Type.NUMBER },
                  reasoning: { type: Type.STRING }
                },
                required: ['id', 'newUnitPrice', 'reasoning']
              }
            },
            strategicSummary: { type: Type.STRING }
          },
          required: ['optimizedItems', 'strategicSummary']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    
    return JSON.parse(cleanJsonText(text));

  } catch (error) {
    console.error("Optimization Error:", error);
    return { optimizedItems: [], strategicSummary: "Falha na otimização." };
  }
};

// NEW: Generate Debt Strategy
export const generateDebtStrategy = async (debts: any[]): Promise<string> => {
  try {
    const debtsStr = JSON.stringify(debts);
    const prompt = `
      Você é um consultor financeiro especializado em construção civil.
      Analise a seguinte lista de dívidas e contas a pagar:
      ${debtsStr}

      Gere uma estratégia de pagamento recomendada, priorizando a redução de juros altos e a manutenção do fluxo de caixa para a obra.
      Seja sucinto e use formatação Markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Análise não disponível.";
  } catch (error) {
    console.error("Error generating debt strategy:", error);
    return "Erro ao gerar estratégia.";
  }
};

// NEW: Generate Schedule from Project Description (Basic)
export const generateScheduleFromProject = async (projectDescription: string): Promise<Partial<ScheduleItem>[]> => {
  try {
    const prompt = `
      Atue como um gerente de projetos de construção civil.
      Crie um cronograma físico preliminar para a seguinte obra: "${projectDescription}".

      Liste as principais macro-atividades.
      Para cada atividade, estime:
      1. Nome da Tarefa (taskName)
      2. Categoria (Serviços Preliminares, Fundação, Estrutura, Alvenaria, Elétrica, Hidráulica, Acabamento, Pintura, Outros)
      3. Duração em dias (durationDays)
      4. Peso físico (%) aproximado (physicalWeight)

      Retorne um JSON array.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              taskName: { type: Type.STRING },
              category: { type: Type.STRING },
              durationDays: { type: Type.NUMBER },
              physicalWeight: { type: Type.NUMBER },
            },
            required: ['taskName', 'category', 'durationDays', 'physicalWeight'],
          },
        },
      }
    });

    const text = response.text;
    if (!text) return [];

    const cleanedText = cleanJsonText(text);
    const rawItems = JSON.parse(cleanedText);

    let currentDate = new Date();
    
    return rawItems.map((item: any) => {
        const start = new Date(currentDate);
        const end = new Date(start);
        end.setDate(end.getDate() + (item.durationDays || 1));
        
        // Advance date for next task (simple waterfall)
        currentDate.setDate(currentDate.getDate() + Math.ceil((item.durationDays || 1) * 0.8));

        return {
            id: Math.random().toString(36).substr(2, 9),
            taskName: item.taskName,
            category: item.category,
            startDate: start.toISOString().split('T')[0],
            endDate: end.toISOString().split('T')[0],
            status: 'Pendente',
            physicalWeight: item.physicalWeight,
            progress: 0
        } as ScheduleItem;
    });

  } catch (error) {
    console.error("Error generating schedule:", error);
    return [];
  }
};

// --- GEN OBRAS AI SERVICES ---

export const generateSmartSchedule = async (budgetItems: BudgetItem[]): Promise<Partial<GenScheduleTask>[]> => {
  try {
    const itemsStr = JSON.stringify(budgetItems.map(i => ({ desc: i.description, qtd: i.quantity, cat: i.category })));
    const prompt = `
      Aja como um Gerente de Obras Sênior e um IA Planner.
      Com base nestes itens de orçamento: ${itemsStr}

      Gere um cronograma de obra detalhado e lógico.
      
      Para cada tarefa:
      1. Agrupe serviços similares em macro-etapas.
      2. Estime a duração em dias com base na quantidade e complexidade.
      3. Identifique a ordem lógica (ex: Fundação antes de Parede).
      4. Considere que a obra começa "HOJE".
      
      Retorne JSON:
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Nome da etapa/tarefa" },
              category: { type: Type.STRING },
              duration: { type: Type.NUMBER, description: "Duração em dias" },
              startDayOffset: { type: Type.NUMBER, description: "Dias após o início da obra que esta tarefa começa" },
            },
            required: ['name', 'category', 'duration', 'startDayOffset'],
          },
        },
      }
    });

    const text = response.text;
    if (!text) return [];
    const cleanedText = cleanJsonText(text);
    const rawData = JSON.parse(cleanedText);

    const today = new Date();

    return rawData.map((item: any) => {
      const start = new Date(today);
      start.setDate(today.getDate() + item.startDayOffset);
      const end = new Date(start);
      end.setDate(end.getDate() + item.duration);

      return {
        id: Math.random().toString(36).substr(2, 9),
        name: item.name,
        category: item.category,
        plannedStart: start.toISOString().split('T')[0],
        plannedEnd: end.toISOString().split('T')[0],
        duration: item.duration,
        progress: 0,
        status: 'Pendente'
      } as GenScheduleTask;
    });

  } catch (error) {
    console.error("Smart Schedule Error:", error);
    return [];
  }
};

export const recalculateSmartSchedule = async (tasks: GenScheduleTask[], issues: string): Promise<GenScheduleTask[]> => {
  try {
    const tasksStr = JSON.stringify(tasks.map(t => ({ 
      id: t.id, name: t.name, start: t.plannedStart, end: t.plannedEnd, progress: t.progress 
    })));
    
    const prompt = `
      Você é uma IA de Gestão de Crise em Obras.
      
      Cronograma Atual: ${tasksStr}
      
      Novas Informações/Problemas reportados pelo usuário: "${issues}"
      
      AÇÃO:
      1. Reajuste as datas de início e fim das tarefas futuras considerando os atrasos ou adiantamentos.
      2. Mantenha as tarefas já concluídas (100%) como estão.
      3. Adicione uma observação curta (aiObservation) na tarefa afetada explicando a mudança.
      4. Retorne a lista completa atualizada.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              plannedStart: { type: Type.STRING },
              plannedEnd: { type: Type.STRING },
              aiObservation: { type: Type.STRING },
            },
            required: ['id', 'plannedStart', 'plannedEnd'],
          },
        },
      }
    });

    const text = response.text;
    if (!text) return tasks;
    
    const updates = JSON.parse(cleanJsonText(text));
    
    // Merge updates
    return tasks.map(t => {
      const update = updates.find((u: any) => u.id === t.id);
      if (update) {
        return { 
          ...t, 
          plannedStart: update.plannedStart, 
          plannedEnd: update.plannedEnd, 
          aiObservation: update.aiObservation 
        };
      }
      return t;
    });

  } catch (error) {
    console.error("Recalculate Error:", error);
    return tasks;
  }
};

export const generateProgressReport = async (tasks: GenScheduleTask[]): Promise<GenAiReport | null> => {
  try {
    const tasksStr = JSON.stringify(tasks);
    const prompt = `
      Analise o progresso desta obra com base no cronograma: ${tasksStr}
      
      Gere um relatório executivo.
      
      Retorne JSON:
      - physicalProgress: % total físico (média ponderada simples).
      - plannedProgress: % que deveria estar pronto hoje.
      - delayDays: estimativa de atraso em dias.
      - riskAnalysis: Texto curto sobre riscos futuros.
      - recommendations: Array de strings com sugestões.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                physicalProgress: {type: Type.NUMBER},
                plannedProgress: {type: Type.NUMBER},
                delayDays: {type: Type.NUMBER},
                riskAnalysis: {type: Type.STRING},
                recommendations: {type: Type.ARRAY, items: {type: Type.STRING}},
            },
            required: ['physicalProgress', 'recommendations', 'riskAnalysis']
        }
      }
    });
    
    const text = response.text;
    if (!text) return null;
    
    const data = JSON.parse(cleanJsonText(text));
    
    return {
      id: Date.now().toString(),
      projectId: '',
      generatedAt: new Date().toISOString(),
      ...data
    } as GenAiReport;

  } catch (error) {
    console.error("Report Error:", error);
    return null;
  }
};

// --- GEN EQUIPES AI SERVICES ---

export const analyzeTeamPerformance = async (
  members: TeamMember[], 
  productions: TeamProduction[], 
  payments: TeamPayment[]
): Promise<{
  analysis: string;
  costProjection: string;
  recommendations: string[];
  teamHealth: 'Ótima' | 'Boa' | 'Crítica';
}> => {
  try {
    const dataStr = JSON.stringify({ members, productions, payments });
    const prompt = `
      Atue como um Diretor de Recursos Humanos e Engenheiro de Produção.
      Analise os dados desta equipe de obra:
      ${dataStr}

      Gere uma análise estratégica.
      
      Retorne JSON com:
      - analysis: Resumo da performance da equipe e produtividade.
      - costProjection: Previsão textual de custos futuros (estouro ou economia).
      - recommendations: Lista de ações (manter, treinar, substituir, bonificar).
      - teamHealth: 'Ótima', 'Boa' ou 'Crítica'.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING },
            costProjection: { type: Type.STRING },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            teamHealth: { type: Type.STRING, description: "Ótima, Boa ou Crítica" }
          },
          required: ['analysis', 'costProjection', 'recommendations', 'teamHealth']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No AI response");
    
    return JSON.parse(cleanJsonText(text));

  } catch (error) {
    console.error("Team Analysis Error:", error);
    return {
      analysis: "Erro ao analisar equipe.",
      costProjection: "Indisponível",
      recommendations: ["Verifique os dados inseridos"],
      teamHealth: "Crítica"
    };
  }
};