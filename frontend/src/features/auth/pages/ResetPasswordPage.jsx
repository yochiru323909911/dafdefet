import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { resetPasswordRequest } from "../auth.api.js";
import "../auth.css";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");

    if (formData.newPassword !== formData.confirmPassword) {
      setStatus("error");
      setMessage("הסיסמאות אינן תואמות.");
      return;
    }

    setStatus("loading");

    try {
      await resetPasswordRequest(token, formData.newPassword);

      setStatus("success");
      setMessage("הסיסמה שלך עודכנה בהצלחה!");
    } catch (error) {
      setStatus("error");
      setMessage(
        error.response?.data?.message ||
          "לא ניתן לאפס את הסיסמה. ייתכן שהקישור פג תוקף או שאינו תקין."
      );
    }
  };

  if (!token) {
    return (
      <div className="auth-page reset-password-page">
        <div className="auth-card">
          <header className="auth-header">
            <h1>איפוס סיסמה</h1>
          </header>

          <div className="auth-content">
            <p className="error-message" role="alert">
              קישור איפוס הסיסמה אינו תקין.
            </p>

            <div className="auth-footer">
              <Link to="/forgot-password">
                בקשת קישור איפוס חדש
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page reset-password-page">
      <div className="auth-card">
        <header className="auth-header">
          <h1>בחירת סיסמה חדשה</h1>
          <p>בחרו סיסמה חדשה לחשבון שלכם.</p>
        </header>

        <div className="auth-content">
          {status !== "success" && (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="new-password">סיסמה חדשה</label>
                <input
                  id="new-password"
                  type="password"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="הזינו סיסמה חדשה"
                  minLength={8}
                  maxLength={72}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="confirm-password">
                  אימות סיסמה חדשה
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="הזינו שוב את הסיסמה החדשה"
                  minLength={8}
                  maxLength={72}
                  required
                />
              </div>

              <button type="submit" disabled={status === "loading"}>
                {status === "loading" ? "מעדכן סיסמה..." : "עדכון סיסמה"}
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

          {status === "success" && (
            <div className="auth-footer">
              <Link className="auth-primary-link" to="/login">
                מעבר להתחברות
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;