
import { GoogleGenAI, Type } from '@google/genai';
import { InventoryItem, Rack, Location } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getInventoryAnalysis = async (items: InventoryItem[], racks: Rack[]): Promise<string> => {
  const prompt = `
    Analyze the following warehouse inventory data. 
    - Identify items with low stock (quantity less than 10).
    - Identify items with high stock (quantity more than 100).
    - List the top 3 most stocked items.
    - Calculate the overall warehouse utilization percentage (occupied spots vs total spots).
    
    Provide the response as a concise, human-readable summary.

    Racks configuration: ${JSON.stringify(racks, null, 2)}
    Current inventory: ${JSON.stringify(items, null, 2)}
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating inventory analysis:", error);
    throw new Error("Failed to communicate with Gemini API.");
  }
};

export const suggestItemPlacement = async (racks: Rack[], items: InventoryItem[]): Promise<Location | null> => {
    const occupiedSlots = items.map(item => item.location);
    
    const prompt = `
      You are an intelligent warehouse management system. Your task is to find the first available empty slot for a new item.
      
      Warehouse Rack Configuration: ${JSON.stringify(racks)}
      
      Currently Occupied Slots: ${JSON.stringify(occupiedSlots)}

      Iterate through the racks, shelves, and positions in order (Rack A, Shelf 1, Position 1, then Position 2, etc.) and return the very first slot that is NOT in the occupied list.

      Respond ONLY with a single, valid JSON object representing the location. Do not add any other text or markdown formatting.
      Example response: {"rackId": "A", "shelf": 1, "position": 5}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        rackId: { type: Type.STRING },
                        shelf: { type: Type.INTEGER },
                        position: { type: Type.INTEGER },
                    },
                    required: ["rackId", "shelf", "position"],
                },
            },
        });
        
        const jsonText = response.text.trim();
        const suggestedLocation = JSON.parse(jsonText) as Location;
        
        // Basic validation
        const rackExists = racks.some(r => r.id === suggestedLocation.rackId);
        if (rackExists) {
            return suggestedLocation;
        }
        return null;

    } catch (error) {
        console.error("Error suggesting item placement:", error);
        // Fallback to manual search if API fails
        for (const rack of racks) {
            for (let shelf = 1; shelf <= rack.shelves; shelf++) {
                for (let position = 1; position <= rack.positionsPerShelf; position++) {
                    const isOccupied = occupiedSlots.some(
                        slot => slot.rackId === rack.id && slot.shelf === shelf && slot.position === position
                    );
                    if (!isOccupied) {
                        return { rackId: rack.id, shelf, position };
                    }
                }
            }
        }
        return null;
    }
};
