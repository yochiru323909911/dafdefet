
import { useEffect, useState } from "react";
import { getMeRequest } from "../../auth/auth.api.js";

import ProfileHeader from "../components/ProfileHeader";


import "../profile.css";
import AccountTabs from "../components/AccountTabs.jsx";
import ProfilePage from "./ProfilePage.jsx";
import MyBooksPage from "../../myBooks/pages/MyBooksPage.jsx";
import NotificationsPage from "../../notifications/pages/NotificationsPage.jsx";

const MyAccountPage = () => {
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("personal");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      try {
        setError(null);

        const user = await getMeRequest();
        console.log("User received from API:", user);

        setProfile(user);

      } catch (error) {
        setError(
          error.response?.data?.message ||
          "טעינת פרטי החשבון נכשלה"
        );
      } finally {
        setIsLoading(false);
      }
    };

    getUser();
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

      <ProfileHeader profile={profile} />

      <AccountTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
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

      </section>

    </main>
  );
};

export default MyAccountPage;
