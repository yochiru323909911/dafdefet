import React from 'react'
import { NavLink } from 'react-router'

const Header = () => {
    return (
        <div>
            <nav>
                <NavLink to={"/"}>דף הבית</NavLink>
                <NavLink to={"/books-catalog"}>קטלוג הספרים</NavLink>
                <NavLink to={"/register"}>הרשמה</NavLink>
                <NavLink to={"/login"}>התחברות</NavLink>
                <NavLink to={"/AddBook"}>הוסף ספר</NavLink>
            </nav>
        </div>
    )
}

export default Header