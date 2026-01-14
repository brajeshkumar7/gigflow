import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { fetchGigDetails, fetchMyGigs } from '../features/gigs/gigSlice';
import { fetchBids, hireBid, submitBid } from '../features/bids/bidSlice';
import BidModal from '../components/BidModal';

const GigDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selected, bids } = useSelector((state) => state.gigs);
  const bidState = useSelector((state) => state.bids.items);
  const { user } = useSelector((state) => state.auth);
  const [showBid, setShowBid] = useState(false);

  useEffect(() => {
    dispatch(fetchGigDetails(id));
    if (user) {
      const gig = selected || { ownerId: null };
      if (String(gig.ownerId) === String(user._id || user.id)) {
        dispatch(fetchBids(id));
      }
    }
  }, [dispatch, id, user, selected]);

  const isOwner = user && selected && String(selected.ownerId) === String(user._id || user.id);

  const handleHire = async (bidId) => {
    const result = await dispatch(hireBid(bidId));
    if (hireBid.fulfilled.match(result)) {
      // Refresh gig details and bids after hiring
      dispatch(fetchGigDetails(id));
      dispatch(fetchBids(id));
    }
  };

  if (!selected) return <div>Loading...</div>;

  const ownerBids = bids?.length ? bids : bidState;

  return (
    <div className="bg-white p-6 rounded shadow">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-semibold">{selected.title}</h2>
          <p className="text-gray-700 mt-2">{selected.description}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-semibold">${selected.budget}</p>
          <p className="text-sm text-gray-500">Status: {selected.status}</p>
        </div>
      </div>

      {user && !isOwner && selected.status === 'open' && user.role === 'freelancer' && (
        <button 
          onClick={() => setShowBid(true)} 
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
        >
          Submit Bid
        </button>
      )}
      {selected.status === 'assigned' && (
        <div className="mt-4 px-4 py-2 bg-green-100 text-green-800 rounded">
          This gig has been assigned to a freelancer.
        </div>
      )}

      {isOwner && (
        <div className="mt-6">
          <h3 className="text-xl font-semibold mb-3">
            Bids {ownerBids.length > 0 && `(${ownerBids.length})`}
          </h3>
          {ownerBids.length === 0 ? (
            <p className="text-gray-500">No bids yet for this gig.</p>
          ) : (
            <div className="space-y-3">
              {ownerBids.map((bid) => (
                <div key={bid._id} className="border rounded p-3 flex justify-between items-center">
                  <div>
                    <p className="font-medium">{bid.freelancerId?.name || 'Bid'}</p>
                    <p className="text-sm text-gray-600">{bid.message}</p>
                    <p className="text-sm text-gray-500">${bid.price}</p>
                    <span className="text-xs text-gray-500">Status: {bid.status}</span>
                  </div>
                  {selected.status === 'open' && bid.status === 'pending' && (
                    <button
                      onClick={() => handleHire(bid._id)}
                      className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      Hire
                    </button>
                  )}
                  {bid.status === 'hired' && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded text-sm">
                      Hired
                    </span>
                  )}
                  {bid.status === 'rejected' && (
                    <span className="px-3 py-1 bg-red-100 text-red-800 rounded text-sm">
                      Rejected
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showBid && (
        <BidModal 
          gigId={id} 
          onClose={() => {
            setShowBid(false);
            // Refresh gig details in case new bid was added
            dispatch(fetchGigDetails(id));
          }} 
        />
      )}
    </div>
  );
};

export default GigDetails;
