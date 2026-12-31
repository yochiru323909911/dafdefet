import { useCallback, useEffect, useState } from 'react'

import {
    getAllLoans,
    getAllLoanRequests
} from '../admin.api.js'

import LoansTable from '../components/LoansTable.jsx'
import LoanRequestsTable from '../components/LoanRequestsTable.jsx'
import './adminPages.css'

// עמוד ניהול השאלות ובקשות ההשאלה
const ManageLoansPage = () => {
    const [loans, setLoans] = useState([])
    const [requests, setRequests] = useState([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // טעינת השאלות ובקשות ההשאלה מהשרת
    const fetchLoansData = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const [loansData, requestsData] = await Promise.all([
                getAllLoans(),
                getAllLoanRequests()
            ])

            setLoans(loansData)
            setRequests(requestsData)
        } catch (err) {
            console.error('Failed to load loans data:', err)
            setError('לא ניתן לטעון את נתוני ההשאלות.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchLoansData()
    }, [fetchLoansData])

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <h1>ניהול השאלות</h1>
                <p>
                    בעמוד זה ניתן לצפות בהשאלות הקיימות
                    ובבקשות ההשאלה שהוגשו במערכת.
                </p>
            </div>


            {error && (
                <p className="admin-error">
                    {error}
                </p>
            )}

            <section>
                <h2>השאלות במערכת</h2>

                <LoansTable
                    loans={loans}
                    loading={loading}
                />
            </section>

            <section>
                <h2>בקשות השאלה</h2>

                <LoanRequestsTable
                    requests={requests}
                    loading={loading}
                />
            </section>
        </div>
    )
}

export default ManageLoansPage