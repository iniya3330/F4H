
import { GoogleGenAI, Type } from "@google/genai";
import { GovScheme } from "../types";
import { Language } from "../translations";

// Always use named parameter and process.env.API_KEY directly for initialization
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCampaignContent = async (data: {
  patientName: string;
  medicalCondition: string;
  hospitalName: string;
  amountNeeded: number;
  location: string;
  language?: Language;
}) => {
  const lang = data.language === 'hi' ? 'Hindi' : 'English';
  const prompt = `Write a compelling and empathetic medical crowdfunding campaign title and description in ${lang} for ${data.patientName}, who is suffering from ${data.medicalCondition} and being treated at ${data.hospitalName} in ${data.location}. The total target is ₹${data.amountNeeded}. The tone should be urgent but hopeful. Format the response as JSON with keys 'title' and 'description'.`;

  // Standard generateContent usage with JSON response config
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING }
        },
        required: ["title", "description"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const verifyMedicalDocument = async (base64Data: string, mimeType: string) => {
  const prompt = "Analyze this document. Is it a valid medical document (bill, prescription, admission letter) or a valid identity proof (Aadhar, PAN, Passport)? Return a JSON object indicating if it's valid, the type of document detected, and a short reason if invalid.";
  
  const imagePart = {
    inlineData: {
      data: base64Data.split(',')[1], // Remove the data:image/png;base64, prefix
      mimeType: mimeType
    },
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [imagePart, { text: prompt }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          valid: { type: Type.BOOLEAN },
          documentType: { type: Type.STRING },
          reason: { type: Type.STRING }
        },
        required: ["valid", "documentType"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const verifyEmergencyVideoFrame = async (base64Data: string) => {
  const prompt = "Analyze this frame from a live emergency video. Does it appear to be a genuine patient or family member in a medical emergency? Check for indicators of distress, medical environment, and real person. Return a JSON object indicating if it's likely valid and a reason.";
  
  const imagePart = {
    inlineData: {
      data: base64Data.split(',')[1],
      mimeType: 'image/jpeg'
    },
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [imagePart, { text: prompt }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          valid: { type: Type.BOOLEAN },
          reason: { type: Type.STRING }
        },
        required: ["valid", "reason"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const verifyUpiNumber = async (number: string) => {
  const prompt = `Validate if the following 10-digit number is a likely valid Indian mobile number and simulate a check for an active UPI ID (BHIM/Paytm/PhonePe). Number: ${number}. Return a JSON object with 'isValidUpi' (boolean) and 'associatedName' (string, optional). For simulation: if number ends in an even digit, it's valid.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isValidUpi: { type: Type.BOOLEAN },
          associatedName: { type: Type.STRING }
        },
        required: ["isValidUpi"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const findGovSchemes = async (condition: string, location: string, language?: Language): Promise<GovScheme[]> => {
  const lang = language === 'hi' ? 'Hindi' : 'English';
  const prompt = `Based on the medical condition '${condition}' and location '${location}', list 3 real government medical financial assistance schemes available in India (or globally if no specific local matches). Provide the name, description, eligibility criteria, and a link. ALL TEXT MUST BE IN ${lang}. Format as a JSON array.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            eligibility: { type: Type.STRING },
            applyLink: { type: Type.STRING }
          },
          required: ["name", "description", "eligibility", "applyLink"]
        }
      }
    }
  });

  return JSON.parse(response.text);
};

export const getChatbotResponse = async (userMessage: string, language: Language, history: { role: 'user' | 'model', text: string }[] = []) => {
  const lang = language === 'hi' ? 'Hindi' : 'English';
  
  const systemInstruction = `You are the F4H AI Assistant. Your goal is to help users understand the F4H platform and crowdfunding in general. 
  Key facts about F4H:
  - Zero-fee medical crowdfunding platform (0% platform fees).
  - Uses AI to speed up fundraising (automated campaign generation).
  - Provides immediate emergency advances from reserve funds (20% of target) for critical emergencies.
  - Recovers the advance from later donations.
  - Suggests verified government medical schemes based on condition and location.
  - Direct disbursement to hospital accounts.
  - 100% transparency dashboard for donors.
  
  Please respond only in ${lang}. Be empathetic, professional, and concise. If you don't know the answer, ask the user to contact support at support@f4h.org.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: history.length > 0 
      ? history.map(h => ({ role: h.role, parts: [{ text: h.text }] })).concat([{ role: 'user', parts: [{ text: userMessage }] }]) as any
      : userMessage,
    config: {
      systemInstruction,
    }
  });

  return response.text;
};

export const generateCampaignImage = async (prompt: string): Promise<string> => {
  try {
    // Correct model for image generation tasks
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A soft, high-quality, professional empathetic medical stock photo representing: ${prompt}. Cinematic lighting, warm tones.` }]
      }
    });

    // Correctly iterating parts to extract image data as per guidelines
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (error) {
    console.error("Image gen failed:", error);
  }
  return `https://picsum.photos/seed/${Math.random()}/800/400`;
};
