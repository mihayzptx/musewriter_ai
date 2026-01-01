
import { GoogleGenAI, Type } from "@google/genai";
import { StoryState, AIResponse, AppLanguage, Part, Chapter } from "./types";

export interface ProcessedImportResponse extends AIResponse {
  structuredParts: Part[];
}

function getAI() {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export async function processImportedStory(content: string, language: AppLanguage): Promise<ProcessedImportResponse> {
  const ai = getAI();
  const languageName = language === 'uk' ? 'Ukrainian' : 'English';
  
  const prompt = `Ви — професійний літературний редактор. Я імпортую рукопис мовою: ${languageName}.
  Будь ласка, виконайте наступні завдання:
  1. Розділіть вміст на логічні Розділи та Частини.
  2. Виділіть усіх основних персонажів з глибокими рисами, цілями та роллю.
  3. Визначте ключові локації.
  4. Складіть карту сюжетних поворотів (Plot beats).
  5. Надайте високорівневу критику та поради.

  ВМІСТ РУКОПИСУ:
  ${content.slice(0, 35000)}

  ВАЖЛИВО: Поверніть ТІЛЬКИ об'єкт JSON. Використовуйте ${languageName} для всіх текстових полів.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          structuredParts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                chapters: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      content: { type: Type.STRING }
                    },
                    required: ["id", "title", "content"]
                  }
                }
              },
              required: ["id", "title", "chapters"]
            }
          },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          critique: { type: Type.STRING },
          entities: {
            type: Type.OBJECT,
            properties: {
              characters: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    role: { type: Type.STRING },
                    description: { type: Type.STRING },
                    traits: { type: Type.ARRAY, items: { type: Type.STRING } },
                    age: { type: Type.STRING },
                    goals: { type: Type.STRING }
                  },
                  required: ["id", "name", "role", "description", "traits"]
                }
              },
              places: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    atmosphere: { type: Type.STRING }
                  },
                  required: ["id", "name", "description", "atmosphere"]
                }
              }
            },
            required: ["characters", "places"]
          },
          plotAnalysis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                order: { type: Type.NUMBER },
                type: { type: Type.STRING }
              },
              required: ["id", "title", "description", "order", "type"]
            }
          },
          relationships: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                source: { type: Type.STRING },
                target: { type: Type.STRING },
                type: { type: Type.STRING }
              },
              required: ["source", "target", "type"]
            }
          }
        },
        required: ["structuredParts", "suggestions", "critique", "entities", "plotAnalysis", "relationships"]
      }
    }
  });

  try {
    // Fix: Access .text property directly, do not call as method
    return JSON.parse(response.text || "{}");
  } catch (e) {
    throw new Error("Не вдалося обробити відповідь ШІ");
  }
}

export async function generateFictionalMap(story: StoryState): Promise<string> {
  const ai = getAI();
  const placesDesc = story.places.map(p => `${p.name}: ${p.description}`).join('\n');
  const prompt = `Створіть професійну художню мапу для книги "${story.title}".
  Локації: ${placesDesc}.
  Стиль: фентезійна мапа на старому пергаменті, детальна картографія, приглушені кольори. 
  Без сучасних елементів. Професійна якість ілюстрації.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: { aspectRatio: "16:9" }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Не вдалося згенерувати зображення мапи");
}

export async function analyzeStory(story: StoryState & { content: string }): Promise<AIResponse> {
  const ai = getAI();
  const languageName = story.language === 'uk' ? 'Ukrainian' : 'English';
  
  // Base config for structured output
  const config: any = {
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        critique: { type: Type.STRING },
        entities: {
          type: Type.OBJECT,
          properties: {
            characters: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, name: { type: Type.STRING }, role: { type: Type.STRING }, description: { type: Type.STRING }, traits: { type: Type.ARRAY, items: { type: Type.STRING } }, age: { type: Type.STRING }, goals: { type: Type.STRING } } } },
            places: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, name: { type: Type.STRING }, description: { type: Type.STRING }, atmosphere: { type: Type.STRING }, address: { type: Type.STRING } } } }
          }
        },
        plotAnalysis: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, title: { type: Type.STRING }, description: { type: Type.STRING }, order: { type: Type.NUMBER }, type: { type: Type.STRING } } } },
        relationships: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { source: { type: Type.STRING }, target: { type: Type.STRING }, type: { type: Type.STRING } } } }
      }
    }
  };

  // Fix: Maps grounding is only supported in Gemini 2.5 series models.
  // DO NOT set responseMimeType or responseSchema when using the googleMaps tool.
  let modelName = 'gemini-3-flash-preview';
  if (story.worldType === 'real') {
    modelName = 'gemini-2.5-flash';
    config.tools = [{ googleMaps: {} }];
    delete config.responseMimeType;
    delete config.responseSchema;
  }

  const prompt = `Проведіть глибокий аналіз цього розділу історії (${languageName}).
    ЗМІСТ: ${story.content}
    КОНТЕКСТ: Персонажі: ${story.characters?.map(c => c.name).join(', ')}. Локації: ${story.places?.map(p => p.name).join(', ')}.
    ${story.worldType === 'real' ? "Це реальний світ. Для кожної локації знайдіть її реальну адресу або орієнтир. Поверніть відповідь у форматі JSON." : ""}
    Оновіть дані про персонажів, місця, сюжетні лінії та стосунки. Надайте критику.`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: config
  });

  try {
    // Fix: Access .text property directly
    const text = response.text || "{}";
    if (story.worldType === 'real') {
      // In real-world mode, JSON config was omitted as per rules, so we try to extract JSON from the markdown text.
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      return JSON.parse(jsonMatch ? jsonMatch[0] : "{}");
    }
    return JSON.parse(text);
  } catch (e) {
    console.warn("Analysis result parsing failed:", e);
    return {};
  }
}

export async function chatWithAI(message: string, story: StoryState): Promise<string> {
  const ai = getAI();
  const languageName = story.language === 'uk' ? 'Ukrainian' : 'English';
  const totalContent = story.parts.flatMap(p => p.chapters.map(c => c.content)).join('\n').slice(-15000);
  
  const chat = ai.chats.create({
    model: "gemini-3-pro-preview",
    config: {
      systemInstruction: `Ви — літературний коуч світового рівня. Допоможіть автору з книгою "${story.title}". Відповідайте мовою: ${languageName}.`
    }
  });

  const response = await chat.sendMessage({ 
    message: `STORY CONTEXT:\n${totalContent}\n\nUSER QUESTION:\n${message}` 
  });
  // Fix: Access .text property directly
  return response.text || "Вибачте, сталася помилка при генерації відповіді.";
}
