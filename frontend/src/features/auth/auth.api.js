import api from "../../services/api";

export const loginRequest = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    return response.data;
};
export const registerRequest=async(userData)=>{
    const response=await api.post("/auth/register", userData)
    return response.data
}
export const verifyEmailRequest=async(token)=>{
    const response=await api.post("/auth/verify-email", {token})
    return response.data
}
export const resendVerificationRequest=async(email)=>{
    const response=await api.post("/auth/resend-verification", {email})
    return response.data
}

