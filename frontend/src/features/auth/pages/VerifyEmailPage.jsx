import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { verifyEmailRequest } from "../auth.api.js";
import "../auth.css";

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
    <div className="auth-page verify-email-page">
      <div className="auth-card">
        <header className="auth-header">
          <h1>אימות כתובת אימייל</h1>
        </header>

        <div className="auth-content">
          {status === "loading" && (
            <p className="auth-status-message">
              מאמתים את כתובת האימייל שלך...
            </p>
          )}

          {status === "success" && (
            <div className="auth-result">
              <p className="success-message" role="status">
                {message}
              </p>

              <Link className="auth-primary-link" to="/login">
                מעבר להתחברות
              </Link>
            </div>
          )}

          {status === "error" && (
            <div className="auth-result">
              <p className="error-message" role="alert">
                {message}
              </p>

              <Link className="auth-primary-link" to="/resend-verification">
                שליחת קישור אימות חדש
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;