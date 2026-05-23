import { GoogleGenAI, Type } from "@google/genai";

const STATIC_SYNONYMS: Record<string, string[]> = {
  "because": ["since", "as", "due to the fact that", "in that", "given that"],
  "but": ["however", "on the other hand", "yet", "nevertheless", "nonetheless", "conversely"],
  "very": ["extremely", "exceptionally", "notoriously", "highly", "profoundly", "exceedingly"],
  "good": ["excellent", "superb", "valuable", "beneficial", "advantageous", "superior"],
  "bad": ["harmful", "detrimental", "unfavorable", "poor", "unpleasant", "adverse"],
  "happy": ["satisfied", "content", "joyful", "cheerful", "pleased", "delighted"],
  "money": ["wealth", "income", "financial resources", "funds", "capital", "revenue"],
  "people": ["individuals", "citizens", "society", "humans", "persons", "the public"],
  "think": ["believe", "maintain", "argue", "claim", "assert", "contend", "deem"],
  "many": ["numerous", "multiple", "various", "several", "abundant", "copious"],
  "show": ["demonstrate", "illustrate", "reveal", "prove", "indicate", "display"],
  "help": ["support", "assist", "aid", "strengthen", "facilitate", "benefit"],
  "change": ["modify", "alter", "transform", "adjust", "evolve", "refine"],
  "start": ["begin", "commence", "initiate", "embark on"],
  "end": ["finish", "conclude", "terminate", "cease"],
  "make": ["produce", "create", "construct", "generate", "fabricate", "forge"],
  "use": ["utilize", "employ", "apply", "leverage", "exploit"],
  "important": ["vital", "crucial", "significant", "essential", "paramount", "critical"],
  "big": ["large", "massive", "substantial", "grand", "enormous", "colossal"],
  "small": ["tiny", "slight", "minor", "insignificant", "minimal", "negligible"],
  "fast": ["quick", "rapid", "swift", "speedy", "brisk"],
  "slow": ["gradual", "leisurely", "unhurried", "sluggish"],
  "need": ["require", "necessitate", "demand", "desire", "essential", "requirement", "must have", "crave"],
  "want": ["desire", "wish", "crave", "long for", "aim to", "hope for"],
  "say": ["state", "claim", "declare", "mention", "argue", "express", "articulate", "voice"],
  "really": ["truly", "genuinely", "certainly", "actually", "undeniably"],
  "also": ["furthermore", "moreover", "additionally", "in addition", "likewise", "similarly"],
  "like": ["such as", "for instance", "similar to", "comparable to"],
  "right": ["correct", "accurate", "proper", "appropriate", "just", "legitimate"],
  "wrong": ["incorrect", "inaccurate", "mistaken", "erroneous", "unjust", "flawed"],
  "new": ["fresh", "recent", "modern", "novel", "original", "innovative"],
  "old": ["ancient", "aged", "traditional", "former", "previous", "outdated"],
  "great": ["fantastic", "remarkable", "outstanding", "exceptional", "superb", "brilliant"],
  "problem": ["issue", "challenge", "difficulty", "complication", "obstacle", "dilemma"],
  "solution": ["answer", "resolution", "fix", "remedy", "key"],
  "way": ["method", "approach", "manner", "technique", "process"],
  "think of": ["consider", "envision", "contemplate", "imagine"],
  "fact": ["truth", "reality", "certainty", "evidence", "data"],
  "idea": ["concept", "notion", "thought", "theory", "proposal"],
  "group": ["category", "class", "collection", "set", "organization"],
  "point": ["argument", "aspect", "element", "factor", "position"]
};

export const getStaticSynonyms = (word: string): string[] => {
    const lower = word.toLowerCase().trim();
    return STATIC_SYNONYMS[lower] || [];
};

export const fetchSynonymsFromAI = async (word: string): Promise<string[]> => {
    if (!process.env.GEMINI_API_KEY) {
        console.warn("GEMINI_API_KEY not found, skipping AI synonyms");
        return [];
    }
    
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Provide 5-8 single-word or short phrase synonyms for the word "${word}" that would be appropriate in a formal argumentative essay. Return only a JSON array of strings.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });

        const text = response.text;
        if (text) {
            try {
                return JSON.parse(text);
            } catch (pErr) {
                console.error("JSON parse error for synonyms:", pErr);
                return [];
            }
        }
    } catch (error) {
        console.error("Failed to fetch synonyms from AI:", error);
    }
    return [];
};
