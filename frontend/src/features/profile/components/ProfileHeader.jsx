
import "../profile.css";

const ProfileHeader = ({ profile, myLoansCount, getLoansCount }) => {
  const memberSince = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("he-IL", {
        month: "long",
        year: "numeric"
      })
    : null;

  const lenderRating = Number(profile.lenderRating) || 0;
  const borrowerRating = Number(profile.borrowerRating) || 0;

  const renderRating = (rating, label) => (
    <div className="account-rating">
      <span className="account-rating-label">{label}</span>

      <span className="rating-stars">
        {"★".repeat(Math.round(rating))}
        {"☆".repeat(5 - Math.round(rating))}
      </span>

      <span className="account-rating-value">
        {rating > 0
          ? rating.toLocaleString("en-US", { maximumFractionDigits: 2 })
          : "אין דירוגים"}
      </span>
    </div>
  );

  return (
    <section className="account-profile-header">
      <div className="account-user-info">
        <div className="account-user-avatar">
          {profile.fullName?.charAt(0)}
        </div>

        <div className="account-user-details">
          <h1>{profile.fullName}</h1>

          <p className="account-user-city">
            {profile.city || "עיר לא צוינה"}
          </p>

          {memberSince && (
            <p className="account-member-since">
              חבר/ה מאז {memberSince}
            </p>
          )}

          <div className="account-ratings">
            {renderRating(lenderRating, "כמשאיל")}
            {renderRating(borrowerRating, "כשואל")}
          </div>
        </div>
      </div>

      <div className="account-statistics">
        <div className="account-stat-card">
          <span className="account-stat-number">
            {myLoansCount ?? "—"}/2
          </span>
          <span className="account-stat-label">ספרים ששאלתי</span>
        </div>

        <div className="account-stat-card">
          <span className="account-stat-number">
            {getLoansCount ?? "—"}
          </span>
          <span className="account-stat-label">ספרים שהשאלתי</span>
        </div>

        <div className="account-stat-card">
          <span className="account-stat-number">—</span>
          <span className="account-stat-label">התראות חדשות</span>
        </div>
      </div>
    </section>
  );
};

export default ProfileHeader;
