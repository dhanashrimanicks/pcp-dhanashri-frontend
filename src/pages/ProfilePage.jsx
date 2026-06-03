import { useAppContext } from "../context/AppContext";

function ProfilePage() {
  const { state } = useAppContext();
  const user = state.user;

  return (
    <div className="page">
      <h2>👤 My Profile</h2>
      <div className="profile-card">
        <div className="profile-info">
          <h3>Account Details</h3>
          <p><strong>Username:</strong> {user?.username}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Role:</strong> <span className="badge">{user?.role}</span></p>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
