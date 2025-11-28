import { GoogleGenAI } from "@google/genai";

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is missing from environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const explainCodeBlock = async (code: string, context: string): Promise<string> => {
  try {
    const ai = getAIClient();
    
    const prompt = `
      Actúa como un tutor de programación experto y empático.
      
      Contexto del código completo:
      \`\`\`
      ${context}
      \`\`\`

      El estudiante quiere entender específicamente esta línea o bloque:
      \`\`\`
      ${code}
      \`\`\`

      Por favor, explica brevemente qué hace este fragmento y por qué es importante.
      Usa un tono educativo, claro y fomenta la reflexión (metacognición).
      Mantén la respuesta concisa (máximo 2 párrafos) para que quepa en una nota adhesiva.
      Si hay un patrón de diseño o concepto clave, menciónalo.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No se pudo generar una explicación.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error al conectar con la memoria auxiliar de IA. Verifica tu conexión o clave API.";
  }
};

export const suggestRefactor = async (code: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Analiza el siguiente código y sugiere una mejora breve o refactorización para legibilidad o rendimiento: \n\n${code}`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text || "Sin sugerencias.";
  } catch (error) {
    return "Error consultando sugerencias.";
  }
}