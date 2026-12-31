import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

import {
    getAllUsers,
    getAllBooks,
    getAllLoans,
    getAllReviews
} from '../admin.api.js'

import './AdminDashboardPage.css'

// לוח הבקרה הראשי של מנהל המערכת
const AdminDashboardPage = () => {
    const navigate = useNavigate()

    const [stats, setStats] = useState({
        users: 0,
        books: 0,
        loans: 0,
        reviews: 0
    })

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // טעינת נתונים לצורך הצגת סיכום במערכת
    const fetchDashboardData = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const [
                users,
                books,
                loans,
                reviews
            ] = await Promise.all([
                getAllUsers(),
                getAllBooks(),
                getAllLoans(),
                getAllReviews()
            ])

            setStats({
                users: users.length,
                books: books.length,
                loans: loans.length,
                reviews: reviews.length
            })
        } catch (err) {
            console.error('Failed to load dashboard data:', err)
            setError('לא ניתן לטעון את נתוני לוח הבקרה.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchDashboardData()
    }, [fetchDashboardData])

    const dashboardItems = [
        {
            title: 'ניהול משתמשים',
            count: stats.users,
            description: 'צפייה במשתמשים וחסימה או ביטול חסימה',
            path: '/manage-user',
            icon: '👥'
        },
        {
            title: 'ניהול ספרים',
            count: stats.books,
            description: 'צפייה בספרים והסרת ספרים',
            path: '/manage-books',
            icon: '📚'
        },
        {
            title: 'ניהול השאלות',
            count: stats.loans,
            description: 'מעקב אחר ההשאלות במערכת',
            path: '/manage-loans',
            icon: '📖'
        },
        {
            title: 'ניהול ביקורות',
            count: stats.reviews,
            description: 'צפייה בביקורות והסרת ביקורות',
            path: '/manage-reviews',
            icon: '⭐'
        }
    ]

    return (
        <div className="admin-dashboard">
            <div className="admin-dashboard-header">
                <h1>לוח בקרה – מנהל מערכת</h1>

                <p className="admin-dashboard-subtitle">
                    ברוך הבא לממשק הניהול של הספרייה הקהילתית.
                </p>
            </div>
            {error && (
                <p className="admin-error">
                    {error}
                </p>
            )}

            <div className="admin-dashboard-grid">
                {dashboardItems.map((item) => (
                    <div
                        key={item.path}
                        className="admin-dashboard-card"
                        onClick={() => navigate(item.path)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                navigate(item.path)
                            }
                        }}
                    >
                        <div className="admin-dashboard-icon">
                            {item.icon}
                        </div>

                        <h2>{item.title}</h2>

                        <p>{item.description}</p>

                        <div className="admin-dashboard-count">
                            {loading ? 'טוען...' : item.count}
                        </div>

                        <span className="admin-dashboard-link">
                            מעבר לניהול ←
                        </span>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default AdminDashboardPage