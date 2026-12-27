import { useState } from "react";
import { Link } from "react-router";
import { resendVerificationRequest } from "../auth.api.js";
import "../auth.css";

const ResendVerificationPage = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setStatus("loading");
    setMessage("");

    try {
      await resendVerificationRequest(email.trim());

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
    <div className="auth-page resend-verification-page">
      <div className="auth-card">
        <header className="auth-header">
          <h1>שליחת קישור אימות חדש</h1>
          <p>
            אם עדיין לא אימתת את כתובת האימייל שלך,
            הזיני אותה ונשלח לך קישור אימות חדש.
          </p>
        </header>

        <div className="auth-content">
          {status !== "success" && (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="resend-email">כתובת אימייל</label>
                <input
                  id="resend-email"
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
                  ? "שולח..."
                  : "שליחת קישור אימות"}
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

export default ResendVerificationPage;