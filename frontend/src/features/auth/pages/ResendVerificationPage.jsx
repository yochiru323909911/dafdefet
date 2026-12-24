import { useState } from "react";
import { Link } from "react-router";
import { resendVerificationRequest } from "../auth.api.js";

const ResendVerificationPage = () => {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState("idle");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setStatus("loading");
        setMessage("");

        try {
            await resendVerificationRequest(email);

            setStatus("success");
            setMessage(
                "אם החשבון קיים וזקוק לאימות, נשלח אליו קישור אימות חדש."
            );
        } catch (error) {
            setStatus("error");
            setMessage(
                error.response?.data?.message ||
                "לא ניתן לשלוח את המייל כרגע. נסו שוב מאוחר יותר."
            );
        }
    };

    return (
        <div className="resend-verification-page">
            <h1>שליחת קישור אימות חדש</h1>

            <p>
                אם עדיין לא אימתת את כתובת האימייל שלך,
                הזיני אותה ונשלח לך קישור אימות חדש.
            </p>

            {status !== "success" && (
                <form onSubmit={handleSubmit}>
                    <input
                        type="email"
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="כתובת אימייל"
                        required
                    />

                    <button type="submit" disabled={status === "loading"}>
                        {status === "loading"
                            ? "שולח..."
                            : "שליחת קישור אימות"}
                    </button>
                </form>
            )}

            {message && (
                <p className={status === "error" ? "error-message" : "success-message"}>
                    {message}
                </p>
            )}

            {status === "success" && (
                <Link to="/login">חזרה להתחברות</Link>
            )}

            {status !== "success" && (
                <p>
                    <Link to="/login">חזרה להתחברות</Link>
                </p>
            )}
        </div>
    );
};

export default ResendVerificationPage;