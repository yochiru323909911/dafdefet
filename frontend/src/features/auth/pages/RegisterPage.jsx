
import RegisterForm from "../components/RegisterForm.jsx";
import "../auth.css";

const RegisterPage = () => {
    return (
        <div className="register-page">

            <header className="register-header">
                <h1>הצטרפו לקהילת Dafdefet 📚</h1>
                <p>כמה פרטים קטנים ואפשר להתחיל לקרוא</p>
            </header>

            <RegisterForm />

        </div>
    );
};

export default RegisterPage;
