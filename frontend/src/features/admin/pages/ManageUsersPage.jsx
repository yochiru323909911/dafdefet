import { useCallback, useEffect, useState } from 'react'
import {
    getAllUsers,
    blockUser,
    unblockUser
} from '../admin.api.js'

import UsersTable from '../components/UsersTable.jsx'
import './adminPages.css'

// עמוד ניהול משתמשים בממשק הניהול
const ManageUsersPage = () => {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // טעינת כל המשתמשים מהשרת
    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const data = await getAllUsers()
            setUsers(data)
        } catch (err) {
            console.error('Failed to load users:', err)
            setError('לא ניתן לטעון את רשימת המשתמשים.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchUsers()
    }, [fetchUsers])

    // חסימת משתמש
    const handleBlockUser = async (userId) => {
        try {
            setError('')
            await blockUser(userId)
            await fetchUsers()
        } catch (err) {
            console.error('Failed to block user:', err)
            setError('לא ניתן לחסום את המשתמש.')
        }
    }

    // ביטול חסימת משתמש
    const handleUnblockUser = async (userId) => {
        try {
            setError('')
            await unblockUser(userId)
            await fetchUsers()
        } catch (err) {
            console.error('Failed to unblock user:', err)
            setError('לא ניתן לבטל את חסימת המשתמש.')
        }
    }

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <h1>ניהול משתמשים</h1>

                <p>
                    בעמוד זה ניתן לצפות במשתמשים הרשומים במערכת,
                    לחסום משתמשים ולבטל חסימות.
                </p>
            </div>

            {error && (
                <p className="admin-error">
                    {error}
                </p>
            )}

            <UsersTable
                users={users}
                onBlock={handleBlockUser}
                onUnblock={handleUnblockUser}
                loading={loading}
            />
        </div>
    )
}

export default ManageUsersPage