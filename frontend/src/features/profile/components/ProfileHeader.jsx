import "../profile.css";

const ProfileHeader = ({ fullName, email }) => {
    return (
        <section className="profile-header">
            <h1>שלום {fullName} 👋</h1>
            <p>{email}</p>
        </section>
    );
};

export default ProfileHeader;
