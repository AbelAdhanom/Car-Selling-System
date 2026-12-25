import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="container">
      <div className="empty-state" style={{ padding: '4rem 1.5rem', minHeight: '60vh' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '1rem' }}>404</h1>
        <h2>Page Not Found</h2>
        <p>The page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-primary">
          <Home size={20} />
          Go to Homepage
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
