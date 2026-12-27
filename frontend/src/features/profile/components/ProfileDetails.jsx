import "../profile.css";

const ProfileDetails = ({ profile }) => {
  return (
    <div className="profile-details">

      <div className="profile-info">

        <p>
          <strong>שם מלא:</strong>
          <span>{profile.fullName}</span>
        </p>

        <p>
          <strong>טלפון:</strong>
          <span>{profile.phone || "לא הוזן"}</span>
        </p>

        <p>
          <strong>עיר:</strong>
          <span>{profile.city || "לא הוזנה"}</span>
        </p>

        <p>
          <strong>רחוב:</strong>
          <span>{profile.address?.street || "לא הוזן"}</span>
        </p>

        <p>
          <strong>מספר בית:</strong>
          <span>{profile.address?.houseNumber || "לא הוזן"}</span>
        </p>

      </div>

    </div>
  );
};

export default ProfileDetails;