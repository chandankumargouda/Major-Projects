import { searchTool } from "../config/tavily.js";


export const search=async (state)=>{
    try {
        const results = await searchTool.invoke({
            query: state.prompt,
        });
        return {
            ...state,
            searchResults: results,
            images:results?.images ,
        }
    } catch (error) {
        console.error("Error in search agent:", error);
        return {
            ...state,
            searchResults: [],
            images: [],
        }
    }
}