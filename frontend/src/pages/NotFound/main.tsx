import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="mt-4 text-xl text-gray-600">Page Not Found</p>
      <Link to="/" className="mt-6 text-blue-500 hover:underline">
        Go back home
      </Link>
    </div>
  );
};

export default NotFoundPage;
