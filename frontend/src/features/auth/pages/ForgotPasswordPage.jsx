import { useState } from "react";
import { Link } from "react-router";
import { forgotPasswordRequest } from "../auth.api.js";
import "../auth.css";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setStatus("loading");
    setMessage("");

    try {
      await forgotPasswordRequest(email.trim());

      setStatus("success");
      setMessage(
        "אם קיימת במערכת כתובת אימייל זו, יישלח אליה קישור לאיפוס הסיסמה."
      );
    } catch (error) {
      setStatus("error");
      setMessage(
        error.response?.data?.message ||
          "לא ניתן לשלוח את הבקשה כרגע. נסו שוב מאוחר יותר."
      );
    }
  };

  return (
    <div className="auth-page forgot-password-page">
      <div className="auth-card">
        <header className="auth-header">
          <h1>שכחת סיסמה?</h1>
          {status === "idle" && (
            <p>
              הזינו את כתובת האימייל שאיתה נרשמתם,
              ונשלח לכם קישור לאיפוס הסיסמה.
            </p>
          )}
        </header>

        <div className="auth-content">
          {status !== "success" && (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="forgot-email">כתובת אימייל</label>
                <input
                  id="forgot-email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="הזינו את כתובת האימייל שלכם"
                  required
                />
              </div>

              <button type="submit" disabled={status === "loading"}>
                {status === "loading"
                  ? "שולח בקשה..."
                  : "שליחת קישור לאיפוס סיסמה"}
              </button>
            </form>
          )}

          {message && (
            <p
              className={
                status === "error" ? "error-message" : "success-message"
              }
              role={status === "error" ? "alert" : "status"}
            >
              {message}
            </p>
          )}

          <div className="auth-footer">
            <Link to="/login">חזרה להתחברות</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;