import { NavLink } from 'react-router'
import './Layout.css'

const Footer = () => {
  return (
    <footer className="app-footer">
      <div className="app-footer__inner">
        <span className="app-footer__brand">דפדפת — ספרייה שיתופית בין שכנים</span>
        <nav>
          <NavLink to="/books-catalog">קטלוג ספרים</NavLink>
          <NavLink to="/login">התחברות</NavLink>
          <NavLink to="/register">הרשמה</NavLink>
        </nav>
      </div>
    </footer>
  )
}

export default Footer