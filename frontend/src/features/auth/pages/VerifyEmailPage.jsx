import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { verifyEmailRequest } from "../auth.api.js";

const VerifyEmailPage = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [status, setStatus] = useState("loading");
    const [message, setMessage] = useState("");

    // Prevent duplicate requests in React StrictMode during development
    const requestSent = useRef(false);

    useEffect(() => {
        const verifyEmail = async () => {
            if (!token) {
                setStatus("error");
                setMessage("קישור האימות אינו תקין.");
                return;
            }

            if (requestSent.current) return;
            requestSent.current = true;

            try {
                await verifyEmailRequest(token);

                setStatus("success");
                setMessage("כתובת האימייל שלך אומתה בהצלחה!");
            } catch (error) {
                setStatus("error");
                setMessage(
                    error.response?.data?.message ||
                    "אימות כתובת האימייל נכשל. ייתכן שהקישור פג תוקף או שכבר נעשה בו שימוש."
                );
            }
        };

        verifyEmail();
    }, [token]);

    return (
        <div className="verify-email-page">
            <h1>אימות כתובת אימייל</h1>

            {status === "loading" && (
                <p>מאמתים את כתובת האימייל שלך...</p>
            )}

            {status === "success" && (
                <div>
                    <p>{message}</p>
                    <Link to="/login">מעבר להתחברות</Link>
                </div>
            )}

            {status === "error" && (
                <div>
                      <p>{message}</p>
        <Link to="/resend-verification">
            שליחת קישור אימות חדש
        </Link>
                </div>
            )}
        </div>
    );
};

export default VerifyEmailPage;