import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="page not-found">
      <h2>404 - Page Not Found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link to="/dashboard" className="btn-primary">
        Go to Dashboard
      </Link>
    </div>
  );
}

export default NotFoundPage;
