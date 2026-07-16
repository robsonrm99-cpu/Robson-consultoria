import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser
  app.use(express.json());

  // API Route
  app.post("/api/analyze-proposal", async (req: express.Request, res: express.Response) => {
    try {
      const { credit, initialInvestment, monthlyPayment } = req.body;

      if (!credit || !initialInvestment || !monthlyPayment) {
        return res.status(400).json({ error: "Parâmetros obrigatórios ausentes." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        // High-quality fallback for development/offline
        const mockResponse = getMockAnalysis(credit, initialInvestment, monthlyPayment);
        return res.json(mockResponse);
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `Analise a seguinte proposta de consórcio de um lead qualificado vindo de tráfego pago:
- Valor do Crédito Desejado: ${credit}
- Valor Disponível para Investimento Inicial / Lance Inicial: ${initialInvestment}
- Parcela Mensal Confortável: ${monthlyPayment}

Aja como um Planejador Financeiro de Elite e Especialista em Consórcios de Alta Performance.
Forneça uma análise estratégica personalizada em formato JSON estruturado com os seguintes campos:
1. profileName: Um título atraente para o perfil financeiro do cliente (ex: "Investidor de Alto Padrão", "Acelerador de Patrimônio", "Planejamento Inteligente").
2. biddingStrategy: Um objeto contendo:
   - title: Nome da melhor estratégia de lance recomendada (ex: "Lance Embutido Inteligente", "Lance de Contemplação Rápida", "Alavancagem Fixa").
   - description: Explicação detalhada e persuasiva em português de como essa estratégia funcionará para ele com base no seu orçamento mensal e investimento disponível.
   - probability: Classificação de probabilidade de contemplação rápida (ex: "Muito Alta", "Alta", "Estratégica").
3. savingsComparison: Um objeto contendo:
   - consortiumCost: Texto contendo o custo estimado do consórcio (apenas taxa de administração, ex: "R$ 24.000 em taxa de adm zero juros").
   - traditionalFinancingCost: Texto contendo o custo de um financiamento bancário comum para esse crédito (ex: "R$ 180.000 em juros acumulados").
   - estimatedSavings: O valor líquido economizado escolhendo consórcio (ex: "R$ 156.000 economizados").
   - chartData: Um array com exatamente 3 objetos para serem usados em gráficos da biblioteca recharts, mostrando a evolução do saldo devedor ou do custo total em 3 etapas (Início, Meio, Fim). Cada objeto deve ter as chaves "name" (ex: "Início", "Metade", "Fim"), "Consórcio" (custo total pago acumulado em R$) e "Financiamento" (custo total pago acumulado no financiamento em R$). Calcule valores realistas baseados na escolha do cliente (por exemplo, se o crédito é R$ 500.000, o consórcio custará cerca de R$ 580.000 no total acumulado com taxa de administração, enquanto o financiamento custara R$ 1.100.000 ou mais).
4. advisorProseText: Um parágrafo de 3-4 frases extremamente persuasivo, caloroso e profissional explicando os próximos passos e valorizando o perfil dele, convidando-o para uma reunião exclusiva no WhatsApp para habilitar as cartas de crédito com prazos otimizados.

Trabalhe apenas com valores reais adequados a cada categoria para que o gráfico do Recharts seja visualmente impactante.
Retorne APENAS o JSON válido sem tags markdown extra.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              profileName: { type: Type.STRING },
              biddingStrategy: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  probability: { type: Type.STRING }
                },
                required: ["title", "description", "probability"]
              },
              savingsComparison: {
                type: Type.OBJECT,
                properties: {
                  consortiumCost: { type: Type.STRING },
                  traditionalFinancingCost: { type: Type.STRING },
                  estimatedSavings: { type: Type.STRING },
                  chartData: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        Consórcio: { type: Type.NUMBER },
                        Financiamento: { type: Type.NUMBER }
                      },
                      required: ["name", "Consórcio", "Financiamento"]
                    }
                  }
                },
                required: ["consortiumCost", "traditionalFinancingCost", "estimatedSavings", "chartData"]
              },
              advisorProseText: { type: Type.STRING }
            },
            required: ["profileName", "biddingStrategy", "savingsComparison", "advisorProseText"]
          }
        }
      });

      const responseText = response.text || "";
      const analysisData = JSON.parse(responseText.trim());
      res.json(analysisData);

    } catch (error: any) {
      console.error("Gemini call failed, utilizing high-quality fallback: ", error);
      const { credit, initialInvestment, monthlyPayment } = req.body;
      const fallback = getMockAnalysis(credit || "Até R$ 200.000", initialInvestment || "De R$ 5.000 a R$ 50.000", monthlyPayment || "Até R$ 900");
      res.json(fallback);
    }
  });

  // Vite development middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: express.Request, res: express.Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

function getMockAnalysis(credit: string, initialInvestment: string, monthlyPayment: string) {
  let creditValNum = 350000;
  if (credit.includes("Até R$ 200.000")) creditValNum = 150000;
  else if (credit.includes("De R$ 200.000 a R$ 500.000")) creditValNum = 350000;
  else if (credit.includes("De R$ 500.000 a R$ 1.000.000")) creditValNum = 750000;
  else creditValNum = 1500000;

  const taxRate = 0.16; // 16% total administration fee
  const interestRate = 1.10; // ~110% over years under traditional financing

  const consortiumTotal = Math.round(creditValNum * (1 + taxRate));
  const financingTotal = Math.round(creditValNum * (1 + interestRate));
  const savings = financingTotal - consortiumTotal;

  let profileName = "Planejamento Patrimonial Inteligente";
  let strategyTitle = "Lance Embutido Estratégico";
  let strategyDesc = "Com seu aporte disponível somado ao lance embutido de até 30% da própria carta de crédito, criamos uma proposta de alta probabilidade de contemplação nas próximas assembléias, assegurando que você preserve sua liquidez inicial.";
  let prob = "Alta";

  if (initialInvestment.includes("Acima de R$ 100.000") || initialInvestment.includes("De R$ 50.000 a R$ 100.000")) {
    profileName = "Alavancagem de Alto Padrão";
    strategyTitle = "Lance de Contemplação Acelerada";
    strategyDesc = "Utilizando seu expressivo capital inicial para compor um Lance Maximizado somado às regras exclusivas do grupo, posicionamos sua proposta nas raias de maior índice de contemplação do mercado.";
    prob = "Muito Alta";
  }

  return {
    profileName,
    biddingStrategy: {
      title: strategyTitle,
      description: strategyDesc,
      probability: prob,
    },
    savingsComparison: {
      consortiumCost: `R$ ${consortiumTotal.toLocaleString("pt-BR")} (Taxas de Adm. fixas com ZERO juros)`,
      traditionalFinancingCost: `R$ ${financingTotal.toLocaleString("pt-BR")} (Juros bancários estimados amortizados)`,
      estimatedSavings: `R$ ${savings.toLocaleString("pt-BR")} líquidos`,
      chartData: [
        { name: "Início", Consórcio: Math.round(consortiumTotal * 0.1), Financiamento: Math.round(financingTotal * 0.1) },
        { name: "Meio do Plano", Consórcio: Math.round(consortiumTotal * 0.5), Financiamento: Math.round(financingTotal * 0.6) },
        { name: "Entrega Final", Consórcio: consortiumTotal, Financiamento: financingTotal }
      ]
    },
    advisorProseText: "Com as informações enviadas, detectamos uma janela de oportunidade com grupos especiais que se encaixam perfeitamente no seu perfil financeiro. Seu plano personalizado está pronto! Clique no botão abaixo para falar agora mesmo no WhatsApp com o nosso Diretor de Contemplações e habilitar sua carta com condições exclusivas."
  };
}

startServer();
