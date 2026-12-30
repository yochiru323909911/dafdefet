import { useEffect, useState } from "react";
import { useParams } from "react-router";

import {
    getPublicUserProfileRequest
} from "../profile.api";

import { getUserReviews } from "../../reviews/reviews.api";
import { getAssetUrl } from "../../../services/api";

import ReviewList from "../../reviews/components/ReviewList";
import StarRating from "../../reviews/components/StarRating";

import "./PublicProfilePage.css";

const RatingSection = ({
    title,
    description,
    rating,
    reviews,
    loading,
    error,
    emptyMessage
}) => {
    const reviewCount = reviews.length;

    return (
        <section className="public-rating-section">
            <div className="public-rating-section__header">
                <div>
                    <h2>{title}</h2>
                    <p>{description}</p>
                </div>

                <div className="public-rating-summary">
                    <StarRating
                        value={rating}
                        size="medium"
                        showValue={false}
                    />

                    <strong>
                        {reviewCount > 0
                            ? Number(rating || 0).toLocaleString('en-US', {
                                maximumFractionDigits: 2
                            })
                            : "אין דירוג"}
                    </strong>

                    <span>
                        {reviewCount} {reviewCount === 1 ? "ביקורת" : "ביקורות"}
                    </span>
                </div>
            </div>

            <div className="public-rating-section__content">
                <ReviewList
                    reviews={reviews}
                    loading={loading}
                    error={error}
                    emptyMessage={emptyMessage}
                />
            </div>
        </section>
    );
};


const PublicProfilePage = () => {
    const { userId } = useParams();

    const [profile, setProfile] = useState(null);
    const [lenderReviews, setLenderReviews] = useState([]);
    const [borrowerReviews, setBorrowerReviews] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadPublicProfile = async () => {
            try {
                setIsLoading(true);
                setError("");

                const [
                    profileResponse,
                    lenderReviewsResponse,
                    borrowerReviewsResponse
                ] = await Promise.all([
                    getPublicUserProfileRequest(userId),
                    getUserReviews(userId, "LENDER"),
                    getUserReviews(userId, "BORROWER")
                ]);

                setProfile(profileResponse.user);
                setLenderReviews(lenderReviewsResponse);
                setBorrowerReviews(borrowerReviewsResponse);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "טעינת הפרופיל הציבורי נכשלה."
                );
            } finally {
                setIsLoading(false);
            }
        };

        loadPublicProfile();
    }, [userId]);

    if (isLoading) {
        return (
            <main className="public-profile-page">
                <p className="public-profile-message">
                    טוען פרופיל משתמש...
                </p>
            </main>
        );
    }

    if (error || !profile) {
        return (
            <main className="public-profile-page">
                <p className="public-profile-error">
                    {error || "לא נמצאו פרטי משתמש."}
                </p>
            </main>
        );
    }

    const profileImage = getAssetUrl(profile.profileImage);

    return (
        <main className="public-profile-page">

            <header className="public-profile-header">
                <div className="public-profile-avatar">
                    {profileImage ? (
                        <img
                            src={profileImage}
                            alt={`תמונת הפרופיל של ${profile.fullName}`}
                        />
                    ) : (
                        <span>
                            {profile.fullName?.charAt(0) || "?"}
                        </span>
                    )}
                </div>

                <div className="public-profile-header__details">
                    <span className="public-profile-eyebrow">
                        פרופיל משתמש
                    </span>

                    <h1>{profile.fullName}</h1>

                    <p>
                        דירוגים וחוות דעת ממשתמשי הספרייה
                    </p>
                </div>
            </header>

            <div className="public-profile-ratings">

                <RatingSection
                    title="דירוג כמשאיל"
                    description="חוות דעת של משתמשים ששאלו ממנו ספרים"
                    rating={profile.lenderRating}
                    reviews={lenderReviews}
                    emptyMessage="עדיין אין ביקורות על המשתמש כמשאיל."
                />

                <RatingSection
                    title="דירוג כשואל"
                    description="חוות דעת של משתמשים שהשאילו לו ספרים"
                    rating={profile.borrowerRating}
                    reviews={borrowerReviews}
                    emptyMessage="עדיין אין ביקורות על המשתמש כשואל."
                />

            </div>
        </main>
    );
};

export default PublicProfilePage;