
import { useEffect, useState } from "react";
import { getMeRequest } from "../../auth/auth.api.js";

import ProfileHeader from "../components/ProfileHeader";


import "../profile.css";
import AccountTabs from "../components/AccountTabs.jsx";
import ProfilePage from "./ProfilePage.jsx";
import MyBooksPage from "../../myBooks/pages/MyBooksPage.jsx";
import NotificationsPage from "../../notifications/pages/NotificationsPage.jsx";
import MyBorrowedBooksPage from "../../loans/pages/MyBorrowedBooksPage.jsx";
import MyLentBooksPage from "../../loans/pages/MyLentBooksPage.jsx";
import ReceivedRequestsPage from "../../loanRequests/pages/ReceivedRequestsPage.jsx";
import MyWaitlistsPage from "../../waitlist/pages/MyWaitlistsPage.jsx";
import {getBorrowedLoans,getlentLoans} from '../../loans/loans.api.js'
import {getReceivedRequests} from '../../loanRequests/loanRequests.api.js'

const MyAccountPage = () => {
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("personal");
    const [myLoansCount, setMyLoansCount] = useState();
    const [getLoansCount, setGetLoansCount] = useState();
    const [requestsCount, setRequestsCount] = useState();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
     getMeRequest()
    .then(setProfile)
    .catch(err =>
      setError(err.response?.data?.message || "טעינת פרטי החשבון נכשלה")
    )
    .finally(() => setIsLoading(false));

  const isActive = l => l.status === "Active" || l.status === "AwaitingPickup";

  getBorrowedLoans()
    .then(data => setMyLoansCount(data.filter(isActive).length))
    .catch(console.error);

  getlentLoans()
    .then(data => setGetLoansCount(data.filter(isActive).length))
    .catch(console.error);

  getReceivedRequests()
    .then(data => setRequestsCount(data.filter(r => r.status === "Pending").length))
    .catch(console.error);
  }, []);

  if (isLoading) {
    return (
      <main className="my-account-page">
        <p className="account-loading">טעינת החשבון מתבצעת...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="my-account-page">
        <p className="error-message">
          {error || "לא נמצאו פרטי משתמש"}
        </p>
      </main>
    );
  }
  return (
    <main className="my-account-page">

      <ProfileHeader profile={profile} myLoansCount={myLoansCount} getLoansCount={getLoansCount}/>

      <AccountTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        myLoansCount={myLoansCount}
        getLoansCount={getLoansCount}
        requestsCount={requestsCount}
      />

      <section className="account-tab-content">

        {activeTab === "personal" && (
          <ProfilePage
            profile={profile}
            onProfileUpdate={setProfile}
          />
        )}

        {activeTab === "books" && <MyBooksPage/> }

        {activeTab === "notifications" && <NotificationsPage />}
        {activeTab === "myloans" && <MyBorrowedBooksPage setMyLoansCount={setMyLoansCount}/>}
        {activeTab === "getloans" && <MyLentBooksPage setGetLoansCount={setGetLoansCount}/>}
        {activeTab === "getrequests" && <ReceivedRequestsPage setRequestsCount={setRequestsCount}/>}
        {activeTab === "waitlist" && <MyWaitlistsPage />}

      </section>

    </main>
  );
};

export default MyAccountPage;
