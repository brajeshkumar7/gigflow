import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { submitBid } from '../features/bids/bidSlice';

const BidModal = ({ gigId, onClose }) => {
  const [message, setMessage] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await dispatch(submitBid({ gigId, message, price }));
    setLoading(false);
    if (submitBid.fulfilled.match(result)) {
      setMessage('');
      setPrice('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Submit Bid</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Message"
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Price"
            className="w-full border rounded px-3 py-2"
            required
          />
          <div className="flex justify-end space-x-2">
            <button type="button" onClick={onClose} className="px-3 py-1 rounded border">
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="px-3 py-1 rounded bg-indigo-600 text-white disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BidModal;
