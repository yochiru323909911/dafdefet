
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
import { useLocation } from 'react-router';

import MyReviewsPage from "../../reviews/pages/MyReviewsPage.jsx";

const MyAccountPage = () => {
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState(location.state?.tab || 'personal');
  const [myLoansCount, setMyLoansCount] = useState();
  const [getLoansCount, setGetLoansCount] = useState();
  const [requestsCount, setRequestsCount] = useState();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [myLoans, setMyLoans] = useState([]);
  const [getLoans, setGetLoans] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loadingGetLoan, setLoadingGetLoans] = useState(true);
  const [loadingMyLoans, setLoadingMyLoans] = useState(true);
  const [loadinRequests, setLoadinRequests] = useState(true);
  const isActive = l => l.status === "Active" || l.status === "AwaitingPickup";
  const fetchMyLoans=()=>{
    setLoadingMyLoans(true)
    getBorrowedLoans()
    .then(data =>{setMyLoans(data), setMyLoansCount(data.filter(isActive).length)})
    .catch(console.error)
    .finally(()=>setLoadingMyLoans(false))
  }
  const fetchGetLoans=()=>{
    setLoadingGetLoans(true)
    getlentLoans()
    .then(data =>{setGetLoans(data), setGetLoansCount(data.filter(isActive).length)})
    .catch(console.error)
    .finally(()=>setLoadingGetLoans(false))

  }
  const fetchRequest=()=>{
    setLoadinRequests(true)
      getReceivedRequests()
    .then(data =>{setRequests(data), setRequestsCount(data.filter(r => r.status === "Pending").length)})
    .catch(console.error)
    .finally(()=>setLoadinRequests(false))
  }
  useEffect(() => {
     getMeRequest()
    .then(setProfile)
    .catch(err =>
      setError(err.response?.data?.message || "טעינת פרטי החשבון נכשלה")
    )
    .finally(() => setIsLoading(false));

  

fetchMyLoans()
fetchGetLoans()
fetchRequest()
 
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
        fetchFuncs={{fetchGetLoans,fetchMyLoans,fetchRequest}}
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
        {activeTab === "myloans" && <MyBorrowedBooksPage loans={myLoans} setLoans={setMyLoans} setMyLoansCount={setMyLoansCount} loading={loadingMyLoans} />}
        {activeTab === "getloans" && <MyLentBooksPage loans={getLoans} setLoans={setGetLoans} setGetLoansCount={setGetLoansCount} loading={loadingGetLoan} />}
        {activeTab === "getrequests" && <ReceivedRequestsPage requests={requests} setRequests={setRequests} setRequestsCount={setRequestsCount} loading={loadinRequests} />}
        {activeTab === "waitlist" && <MyWaitlistsPage />}
        {activeTab === "myreviews" && <MyReviewsPage />}

      </section>

    </main>
  );
};

export default MyAccountPage;
