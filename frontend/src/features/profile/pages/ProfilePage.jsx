
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import useAuth from "../../../hooks/useAuth.js";
import { getMeRequest } from "../../auth/auth.api.js";
import "../profile.css";
import {
  updateProfileRequest,
  deleteAccountRequest
} from "../profile.api";

import ProfileHeader from "../components/ProfileHeader";
import ProfileDetails from "../components/ProfileDetails";
import ProfileForm from "../components/ProfileForm";
import DeleteAccountDialog from "../components/DeleteAccountDialog";

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const navigate = useNavigate();
  const { logout } = useAuth();

  // טעינת פרטי המשתמש המחובר
  useEffect(() => {
    const getUser = async () => {
      try {
        setError(null);

        const user = await getMeRequest();
        setProfile(user);

      } catch (error) {
        setError(
          error.response?.data?.message ||
          "טעינת הפרופיל נכשלה"
        );
      } finally {
        setIsLoading(false);
      }
    };

    getUser();
  }, []);

  // עדכון פרטי המשתמש
  const handleUpdateProfile = async (formData) => {
    try {
      setIsUpdating(true);
      setError(null);
      setSuccess(null);

      const response = await updateProfileRequest(formData);

      setProfile(response.user);
      setIsEditing(false);
      setSuccess("הפרטים עודכנו בהצלחה!");

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "עדכון הפרטים נכשל"
      );
    } finally {
      setIsUpdating(false);
    }
  };

  // מחיקת חשבון
  const handleDeleteAccount = async () => {
    try {
      setIsDeletingAccount(true);
      setError(null);

      await deleteAccountRequest();

      logout();
      navigate("/login", { replace: true });

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "מחיקת החשבון נכשלה"
      );

      setIsDeleting(false);

    } finally {
      setIsDeletingAccount(false);
    }
  };

  // מצב טעינה
  if (isLoading) {
    return <p>טעינת הפרופיל מתבצעת...</p>;
  }

  // במקרה שלא הצלחנו לטעון משתמש
  if (!profile) {
    return (
      <main className="profile-page">
        <p className="error-message">
          {error || "לא נמצאו פרטי משתמש"}
        </p>
      </main>
    );
  }

  return (
    <main className="profile-page">

      {/* אזור עליון */}
      <ProfileHeader
        fullName={profile.fullName}
        email={profile.email}
      />

      {/* אזור פרטים אישיים */}
      <section className="profile-content">

        <div className="profile-section-header">

          <h2>הפרטים האישיים שלי</h2>

          {!isEditing && (
            <div className="profile-actions">
              <button
                type="button"
                className="edit-profile-button"
                onClick={() => {
                  setIsEditing(true);
                  setError(null);
                  setSuccess(null);
                }}
              >
                עדכון פרטים
              </button>

              <button
                type="button"
                className="delete-account-button"
                onClick={() => setIsDeleting(true)}
              >
                מחיקת חשבון
              </button>
            </div>
          )}

        </div>

        {error && (
          <p className="error-message">{error}</p>
        )}

        {success && (
          <p className="success-message">{success}</p>
        )}

        {isEditing ? (
          <ProfileForm
            initialData={profile}
            onSubmit={handleUpdateProfile}
            onCancel={() => setIsEditing(false)}
            isUpdating={isUpdating}
          />
        ) : (
          <ProfileDetails profile={profile} />
        )}

      </section>

      {/* חלונית אישור מחיקת חשבון */}
      {isDeleting && (
        <DeleteAccountDialog
          onConfirm={handleDeleteAccount}
          onCancel={() => setIsDeleting(false)}
          isDeleting={isDeletingAccount}
        />
      )}

    </main>
  );
};

export default ProfilePage;
