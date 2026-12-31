import { createBrowserRouter } from 'react-router'
import MainLayout from '../components/layout/MainLayout'
import CatalogPage from '../features/catalog/pages/CatalogPage'
import BookDetailsPage from '../features/catalog/pages/BookDetailsPage'
import LoginPage from '../features/auth/pages/LoginPage'
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage'
import RegisterPage from '../features/auth/pages/RegisterPage'
import ResetPasswordPage from '../features/auth/pages/ResetPasswordPage'
import VerifyEmailPage from '../features/auth/pages/VerifyEmailPage'
import MyRequestsPage from '../features/loanRequests/pages/MyRequestsPage'
import ReceivedRequestsPage from '../features/loanRequests/pages/ReceivedRequestsPage'
import LoanDetailsPage from '../features/loans/pages/LoanDetailsPage'
import MyBorrowedBooksPage from '../features/loans/pages/MyBorrowedBooksPage'
import MyLentBooksPage from '../features/loans/pages/MyLentBooksPage'
import AddBookPage from '../features/myBooks/pages/AddBookPage'
import MyBooksPage from '../features/myBooks/pages/MyBooksPage'
import NotificationsPage from '../features/notifications/pages/NotificationsPage'
import MyWaitlistsPage from '../features/waitlist/pages/MyWaitlistsPage'
import AdminDashboardPage from '../features/admin/pages/AdminDashboardPage'
import ManageBooksPage from '../features/admin/pages/ManageBooksPage'
import ManageLoansPage from '../features/admin/pages/ManageLoansPage'
import ManageReviewsPage from '../features/admin/pages/ManageReviewsPage'
import ManageUsersPage from '../features/admin/pages/ManageUsersPage'
import ResendVerificationPage from '../features/auth/pages/ResendVerificationPage'
import Home from '../pages/home-page/home'
import MyAccountPage from '../features/profile/pages/MyAccountPage'
import NotFoundPage from '../pages/not-found/NotFoundPage'
import AdminRoute from '../components/guards/AdminRoute'
import ProtectedRoute from '../components/guards/ProtectedRoute'
import PublicProfilePage from '../features/profile/pages/PublicProfilePage'




const router = createBrowserRouter([
    {
        path: "/",
        element: <MainLayout />,
        children: [

            // Public routes
            { index: true, element: <Home /> },
            { path: "books-catalog", element: <CatalogPage /> },
            { path: "books-catalog/:id", element: <BookDetailsPage /> },

            { path: "login", element: <LoginPage /> },
            { path: "forgot-password", element: <ForgotPasswordPage /> },
            { path: "register", element: <RegisterPage /> },
            { path: "reset-password", element: <ResetPasswordPage /> },
            { path: "verify-email", element: <VerifyEmailPage /> },
            { path: "resend-verification", element: <ResendVerificationPage /> },

            // Protected routes - authenticated users only
            {
                element: <ProtectedRoute />,
                children: [
                    { path: "my-requests", element: <MyRequestsPage /> },
                    { path: "recieved-requests", element: <ReceivedRequestsPage /> },
                    { path: "loans/:id", element: <LoanDetailsPage /> },
                    { path: "my-borrowed-books", element: <MyBorrowedBooksPage /> },
                    { path: "my-lent-books", element: <MyLentBooksPage /> },
                    { path: "AddBook", element: <AddBookPage /> },
                    { path: "my-books", element: <MyBooksPage /> },
                    { path: "notifications", element: <NotificationsPage /> },
                    { path: "my-account", element: <MyAccountPage /> },
                    { path: "users/:userId", element: <PublicProfilePage /> },
                    { path: "my-wait-list", element: <MyWaitlistsPage /> },

                    // Admin routes - administrators only
                    {
                        element: <AdminRoute />,
                        children: [
                            { path: "admin-dashboard", element: <AdminDashboardPage /> },
                            { path: "manage-books", element: <ManageBooksPage /> },
                            { path: "manage-loans", element: <ManageLoansPage /> },
                            { path: "manage-reviews", element: <ManageReviewsPage /> },
                            { path: "manage-user", element: <ManageUsersPage /> }
                        ]
                    }
                ]
            },

            // 404 - Page not found
            { path: "*", element: <NotFoundPage /> }
        ]
    }
]);

export default router;
