import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="p-6">
      <Link
        to="/boards"
        className="inline-block bg-blue-600 text-white px-4 py-2 rounded"
      >
        Go to Boards
      </Link>
    </div>
  );
};

export default Landing;
