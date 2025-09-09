import axiosInstance from "./axiosInstance";

export const loginUser = async (email: string, password: string) => {
    try {
        const res = await axiosInstance.post("/auth/login", { email, password });
        return { success: true, data: res.data };
    } catch (error: any) {
        return { 
            success: false, 
            error: error.response?.data?.message || "Login failed. Please check your credentials."
        };
    }
}

export const registerUser = async (
    email: string,
    password: string,
    displayName: string
) => {
    try {
        const res = await axiosInstance.post("/auth/register", {
            email,
            password,
            displayName
        });
        return { success: true, data: res.data };
    } catch (error: any) {
        return { 
            success: false, 
            error: error.response?.data?.message || "Registration failed. Please try again."
        };
    }
}