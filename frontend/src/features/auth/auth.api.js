import api from "../../services/api";

export const loginRequest = async (credentials) => {
    const response = await api.post("/api/auth/login", credentials);
    return response.data;
};
export const registerRequest=async(userData)=>{
    const response=await api.post("/api/auth/register", userData)
    return response.data
}

export const addressSuggestionsRequest = async (
    text,
    { city = "", field = "address", signal } = {}
) => {
    const response = await api.get("/auth/address-suggestions", {
        params: { text, city, field },
        signal
    });
    return response.data;
};
export const verifyEmailRequest=async(token)=>{
    const response=await api.post("/auth/verify-email", {token})
    return response.data
}
export const resendVerificationRequest=async(email)=>{
    const response=await api.post("/auth/resend-verification", {email})
    return response.data
}

export const forgotPasswordRequest = async (email) => {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
};

export const resetPasswordRequest = async (token, newPassword) => {
    const response = await api.post("/auth/reset-password", {
        token,
        newPassword
    });

    return response.data;
};

export const getMeRequest=async()=>{
    const response=await api.get("/auth/me")
    return response.data
}
