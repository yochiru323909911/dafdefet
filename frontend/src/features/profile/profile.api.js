
import api from "../../services/api";

// עדכון הפרופיל האישי
export const updateProfileRequest = async (data) => {
    const response = await api.patch("/user/profile", data);
    return response.data;
};

// מחיקת החשבון האישי
export const deleteAccountRequest = async () => {
    const response = await api.delete("/user/account");
    return response.data;
};

// שליפת פרופיל ציבורי של משתמש
export const getPublicUserProfileRequest = async (userId) => {
    const response = await api.get(`/user/${userId}/public-profile`);
    return response.data;
};
