import api from "../../services/api";


export const updateProfileRequest = async (data) => {
    const response = await api.patch("/user/profile", data);
    return response.data;
};

export const deleteAccountRequest = async () => {
    const response = await api.delete("/user/account");
    return response.data;
};