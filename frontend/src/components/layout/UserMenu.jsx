import { NavLink, useNavigate } from 'react-router'
import useAuth from '../../hooks/useAuth.js'

const UserMenu = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const displayName = user?.fullName?.trim();

    return (
        <div className="app-header__user-menu">
            {displayName && (
                <span className="app-header__greeting">שלום, {displayName}</span>
            )}
            <NavLink className="app-header__profile" to="/my-profile">
                הפרופיל שלי
            </NavLink>
            <button className="app-header__logout" type="button" onClick={handleLogout}>
                התנתקות
            </button>
        </div>
    );
};

export default UserMenu