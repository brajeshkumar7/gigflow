import { Link } from 'react-router-dom';

const GigCard = ({ gig }) => {
  return (
    <div className="bg-white p-4 rounded shadow">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">{gig.title}</h3>
        <span className="text-sm text-gray-500">${gig.budget}</span>
      </div>
      <p className="text-gray-700 mt-2 line-clamp-2">{gig.description}</p>
      <div className="mt-3 flex justify-between items-center text-sm text-gray-500">
        <span>Status: {gig.status}</span>
        <Link to={`/gigs/${gig._id}`} className="text-indigo-600 hover:underline">
          View
        </Link>
      </div>
    </div>
  );
};

export default GigCard;
