import { NavLink } from 'react-router'
import useAuth from '../../hooks/useAuth.js'
import UserMenu from './UserMenu'
import NotificationBell from '../../features/notifications/components/NotificationBell.jsx'
import './Layout.css'

const Header = () => {
    const { isAuthenticated } = useAuth()

    return (
        <header className="app-header">
            <nav className="app-header__nav">
                <NavLink className="app-header__brand" to="/">
                    <span className="app-header__brand-mark" aria-hidden="true">ד</span>
                    <span>דפדפת</span>
                </NavLink>

                <div className="app-header__links">
                    <NavLink to="/" end>ראשי</NavLink>
                    <NavLink to="/books-catalog">קטלוג ספרים</NavLink>
                    <NavLink to="/my-books">הספרים שלי</NavLink>
                </div>

                <div className="app-header__auth">
                    {isAuthenticated ? (
                        <>
                            <NotificationBell />
                            <UserMenu />
                        </>
                    ) : (
                        <>
                            <NavLink className="app-header__login" to="/login">התחברות</NavLink>
                            <NavLink className="app-header__register" to="/register">הרשמה</NavLink>
                        </>
                    )}
                </div>
            </nav>
        </header>
    )
}

export default Header