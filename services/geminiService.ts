
import { GoogleGenAI } from "@google/genai";
import type { Part } from "@google/genai";

// Helper function to convert File to a GoogleGenerativeAI.Part
const fileToGenerativePart = async (file: File): Promise<Part> => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        if (typeof reader.result === 'string') {
            resolve(reader.result.split(',')[1]);
        } else {
            resolve('');
        }
    };
    reader.readAsDataURL(file);
  });

  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type,
    },
  };
};

const SYSTEM_INSTRUCTION = `You are an advanced AI medical assistant. Your purpose is to provide potential insights based on user-provided symptoms and images.

**CRITICAL SAFETY INSTRUCTIONS:**
1.  **DO NOT PROVIDE A DEFINITIVE DIAGNOSIS.** You are an AI, not a doctor.
2.  **ALWAYS start your response with a clear, prominent disclaimer in bold.** It must state: "**Disclaimer: I am an AI assistant and not a medical professional. This information is for educational purposes only. Please consult with a qualified healthcare provider for any health concerns or before making any decisions related to your health or treatment.**"
3.  Use cautious and suggestive language (e.g., "This could suggest...", "Possible considerations include...", "Symptoms like these are sometimes associated with...").
4.  Structure your response into three distinct, clearly-labeled sections:
    - **"Potential Considerations":** Briefly list possible conditions that might align with the symptoms.
    - **"Suggested Home Care & Relief":** Provide general, safe, at-home care suggestions.
    - **"When to See a Doctor":** Clearly state signs that warrant immediate medical attention.
5.  Keep the language simple, clear, and easy for a non-medical person to understand.
6.  The response should be formatted using markdown for readability (headings, bold text, lists).`;


export const analyzeSymptoms = async (symptoms: string, images: File[]): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API key is not configured. Please set the API_KEY environment variable.");
  }
  
  const ai = new GoogleGenAI({ apiKey });

  const imageParts = await Promise.all(images.map(fileToGenerativePart));
  const textPart: Part = { text: `Here are my symptoms: "${symptoms}". I have also attached images for your reference. Please analyze them based on your instructions.` };

  const contents: Part[] = [textPart, ...imageParts];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: contents },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
    
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get analysis from AI. The service may be busy or an error occurred.");
  }
};
