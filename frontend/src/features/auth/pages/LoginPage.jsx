
import { Link } from "react-router";
import LoginForm from "../components/LoginForm.jsx";
import "../auth.css";

const LoginPage = () => {
    return (
        <div className="login-page">

            <h1>כיף לראות אתכם שוב 👋</h1>
            <p>התחברות לחשבון</p>

            <LoginForm />

            <div className="forgot-password">
                <Link to="/forgot-password">
                    שכחתי סיסמה
                </Link>
            </div>

            <div>
                אין לכם חשבון עדיין?{" "}
                <Link to="/register">
                    הרשמה
                </Link>
            </div>

        </div>
    );
};

export default LoginPage;
