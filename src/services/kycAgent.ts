import { GoogleGenAI, Type } from "@google/genai";
import { doc, updateDoc, serverTimestamp, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { registerVerifiedInvestor } from "./blockchain";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface KYCResult {
  documentData: {
    fullName: string;
    idNumber: string;
    expiryDate: string;
  };
  amlVerdict: {
    approved: boolean;
    riskLevel: 'low' | 'medium' | 'high';
    findings: string;
    sources: string[];
  };
  confidenceScore: number;
}

/**
 * Agente de Procesamiento Documental
 * Extrae información de documentos de identidad usando Gemini 3.1 Pro (Multimodal)
 */
async function documentProcessingAgent(base64Image: string): Promise<any> {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      {
        parts: [
          { text: "Actúa como un experto en verificación de documentos de identidad. Extrae el nombre completo, número de identificación y fecha de expiración de este documento. Responde estrictamente en formato JSON." },
          { inlineData: { mimeType: "image/jpeg", data: base64Image } }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fullName: { type: Type.STRING },
          idNumber: { type: Type.STRING },
          expiryDate: { type: Type.STRING },
          confidence: { type: Type.NUMBER }
        },
        required: ["fullName", "idNumber", "expiryDate"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

/**
 * Agente de Inteligencia AML
 * Investiga antecedentes y listas de sanciones usando Google Search Grounding
 */
async function amlIntelligenceAgent(fullName: string): Promise<any> {
  const prompt = `Investiga a la persona "${fullName}" en listas de sanciones internacionales (OFAC, ONU, UE) y verifica si tiene estatus de Persona Expuesta Políticamente (PEP). 
  Determina si representa un riesgo de lavado de activos para una plataforma de inversión inmobiliaria. 
  Responde en formato JSON con veredicto (approved: boolean), nivel de riesgo (riskLevel: low/medium/high), hallazgos y fuentes (URLs).`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          approved: { type: Type.BOOLEAN },
          riskLevel: { type: Type.STRING },
          findings: { type: Type.STRING },
          sources: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["approved", "riskLevel", "findings"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

/**
 * Agente Orquestador (Root Agent)
 * Coordina el flujo de trabajo de KYC/AML
 */
export async function orchestrateKYC(userId: string, base64Image: string): Promise<KYCResult> {
  console.log("[KYC ORCHESTRATOR] Iniciando verificación para usuario:", userId);
  
  // Paso 1: Procesamiento Documental
  const docData = await documentProcessingAgent(base64Image);
  console.log("[KYC ORCHESTRATOR] Datos extraídos:", docData);

  // Paso 2: Inteligencia AML
  const amlData = await amlIntelligenceAgent(docData.fullName);
  console.log("[KYC ORCHESTRATOR] Veredicto AML:", amlData);

  const result: KYCResult = {
    documentData: {
      fullName: docData.fullName,
      idNumber: docData.idNumber,
      expiryDate: docData.expiryDate
    },
    amlVerdict: amlData,
    confidenceScore: docData.confidence || 0.95
  };

  // Paso 3: Actualización de Estado en Firestore y Registro Blockchain
  if (result.amlVerdict.approved && result.confidenceScore > 0.8) {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);
    const userData = userSnap.data();
    
    // Dirección de billetera (asumida o generada si no existe)
    const walletAddress = userData?.walletAddress || "0x742d35Cc6634C0532925a3b844Bc454e4438f44e"; // Placeholder

    // Registro en Blockchain (ERC-3643 Identity Registry)
    const blockchainTx = await registerVerifiedInvestor(walletAddress);

    await updateDoc(userRef, {
      kycStatus: "verified",
      verificationDate: serverTimestamp(),
      amlRiskLevel: result.amlVerdict.riskLevel,
      fullName: result.documentData.fullName,
      walletAddress: walletAddress,
      identityRegistryTx: blockchainTx
    });
    
    // Log en el backend
    await fetch('/api/kyc/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, result, blockchainTx })
    });
  }

  return result;
}
