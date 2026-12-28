import { registerUser, verifyEmail, resendVerificationEmail, loginUser, forgotPassword, resetPassword, getMe } from "./auth.service.js";
import { searchPickupAddressSuggestions } from "../../services/geocoding.service.js";

//error helper
const errorHandler = (res, error, message) => {
    console.error(`${message}:`, error)
    return res.status(error.statusCode || 500).json({
        message: error.statusCode ? error.message : "Internal server error",
         ...(error.code && { code: error.code })
    })
}
//register
export const register = async (req, res) => {
    try {
        const result = await registerUser(req.body);

        return res.status(201).json(result);

    } catch (error) {
        return errorHandler(res, error, "Register error")
    }
};

export const addressSuggestions = async (req, res) => {
    try {
        const suggestions = await searchPickupAddressSuggestions(
            req.query.text,
            {
                city: req.query.city,
                field: req.query.field
            }
        );
        return res.status(200).json({ suggestions });
    } catch (error) {
        return errorHandler(res, error, "Address suggestions error");
    }
};

//verifyEmail
export const verifyUserEmail = async (req, res) => {
    try {
        const result = await verifyEmail(req.body.token)
        return res.status(200).json(result)

    } catch (error) {
        return errorHandler(res, error, "verify email error")
    }
}

//resendVerificationEmail
export const resendVerification = async (req, res) => {
    try {
        const result = await resendVerificationEmail(req.body.email)
        return res.status(200).json(result)

    } catch (error) {
        return errorHandler(res, error, "resend email verification error")
    }
}

//login
export const login = async (req, res) => {
    try {
        const result = await loginUser(req.body)
        return res.status(200).json(result)

    } catch (error) {
        return errorHandler(res, error, "login error")
    }
}

//forgotPassword
export const forgotPasswordController = async (req, res) => {
    try {
        const result = await forgotPassword(req.body.email)
        return res.status(200).json(result)

    } catch (error) {
       return errorHandler(res, error, "forget password error")

    }
}

//reset password
export const resetPasswordController = async (req, res) => {
    try {
const result=await resetPassword(req.body)
return res.status(200).json(result)
    } catch (error) {
        return errorHandler(res, error, "reset password error")
    }
}

//getMe
export const getMeController=async(req,res)=>{
    try {
        const result=await getMe(req.user.userId)
        return res.status(200).json(result)
        
    } catch (error) {
        return errorHandler(res, error, "get user error")
    }
}
