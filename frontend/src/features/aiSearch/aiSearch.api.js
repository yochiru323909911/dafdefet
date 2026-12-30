import api from "../../services/api";

export const aiBookSearch=async({ query })=>{
    const response=await api.post("ai/search", { query })
    return response.data;
}



