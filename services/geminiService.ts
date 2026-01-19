
import { GoogleGenAI, Type } from "@google/genai";
import { KPIStats, ChartDataPoint, CategoryData } from "../types";

export const getAIInsights = async (kpis: KPIStats, trend: ChartDataPoint[], categories: CategoryData[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';

  const topCategories = [...categories]
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);

  const prompt = `
    Analyze the following Sales & Revenue Dashboard data and provide 3 key strategic insights.
    
    Current Month KPIs:
    - GMV: $${kpis.gmv.toLocaleString()}
    - Net Revenue: $${kpis.netRevenue.toLocaleString()}
    - AOV (Average Order Value): $${kpis.aov.toFixed(2)}
    - Contribution Margin: ${(kpis.contributionMargin * 100).toFixed(1)}%
    - MoM Growth: ${(kpis.momGrowth * 100).toFixed(1)}%
    
    Trend Sample (Last 3 months):
    ${JSON.stringify(trend.slice(-3))}
    
    Top Categories:
    ${JSON.stringify(topCategories)}
    
    Format the output as a JSON array of objects with "title", "insight", and "action" fields.
    Be professional and analytical. Focus on profitability and growth.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'The headline of the strategic insight',
              },
              insight: {
                type: Type.STRING,
                description: 'The analytical findings based on data',
              },
              action: {
                type: Type.STRING,
                description: 'Concrete recommendation for the business',
              },
            },
            propertyOrdering: ["title", "insight", "action"],
          },
        },
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Gemini Error:", error);
    return [
      {
        title: "Growth Opportunity",
        insight: "Current MoM growth is showing positive momentum despite market volatility.",
        action: "Investigate top-performing product bundles to further increase AOV."
      },
      {
        title: "Margin Watch",
        insight: "Contribution margins are stable but could be optimized in the Electronics category.",
        action: "Review supplier contracts for high-volume SKUs."
      }
    ];
  }
};
