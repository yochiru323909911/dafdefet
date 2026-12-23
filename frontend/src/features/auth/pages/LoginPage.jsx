
import { Link } from "react-router";
import LoginForm from "../components/LoginForm.jsx";

const LoginPage = () => {
    return (
        <div className="login-page">
            <h1>כיך לראות אתכם שוב</h1>
            <p>התחברות לחשבון</p>

            <LoginForm />

            <div>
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
