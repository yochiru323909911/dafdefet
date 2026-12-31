
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import useAuth from "../../../hooks/useAuth.js";

const LoginForm = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from;

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [isEmailNotVerified, setIsEmailNotVerified] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setIsEmailNotVerified(false);
        setIsLoading(true);

        try {
            const user = await login(formData);

            if (from?.pathname) {
                navigate(
                    `${from.pathname}${from.search || ""}${from.hash || ""}`,
                    { replace: true }
                );
            } else if (user.role === "admin") {
                navigate("/admin-dashboard", { replace: true });
            } else {
                navigate("/books-catalog", { replace: true });
            }

        } catch (error) {
            const errorCode = error.response?.data?.code;

            if (errorCode === "EMAIL_NOT_VERIFIED") {
                setIsEmailNotVerified(true);
                setError("כתובת האימייל שלך עדיין לא אומתה.");
            } else {
                setError(
                    error.response?.data?.message ||
                    "ההתחברות נכשלה. בבקשה נסו שוב."
                );
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>

            <div>
                <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="אימייל"
                    required
                />
            </div>

            <div>
                <input
                    id="password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="הסיסמה שלך"
                    required
                />
            </div>

            {error && (
                <div>
                    <p className="error-message">{error}</p>

                    {isEmailNotVerified && (
                        <p>
                            עדיין לא אימתתם את המייל?{" "}
                            <Link to="/resend-verification">
                                שליחת קישור אימות חדש
                            </Link>
                        </p>
                    )}
                </div>
            )}

            <button type="submit" disabled={isLoading}>
                {isLoading ? "טוען התחברות..." : "התחבר"}
            </button>
        </form>
    );
};

export default LoginForm;