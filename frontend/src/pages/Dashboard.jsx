import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import GigCard from '../components/GigCard';
import { fetchGigs, createGig, fetchMyGigs } from '../features/gigs/gigSlice';
import socket from '../socket';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, mine } = useSelector((state) => state.gigs);
  const { user } = useSelector((state) => state.auth);
  const [search, setSearch] = useState('');
  const [gigForm, setGigForm] = useState({ title: '', description: '', budget: '' });

  useEffect(() => {
    dispatch(fetchGigs());
    if (user?.role === 'client') dispatch(fetchMyGigs());

    socket.on('hired', (payload) => {
      alert(`You have been hired for ${payload.gigTitle}!`);
    });
    return () => {
      socket.off('hired');
    };
  }, [dispatch, user]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(fetchGigs(search));
  };

  const handleCreateGig = async (e) => {
    e.preventDefault();
    await dispatch(createGig(gigForm));
    setGigForm({ title: '', description: '', budget: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">
          {user?.role === 'client' ? 'My Open Gigs' : 'Open Gigs'}
        </h2>
        {user ? (
          <span className="text-sm text-gray-500 capitalize">{user.role}</span>
        ) : (
          <button className="text-indigo-600 underline" onClick={() => navigate('/login')}>
            Login to bid or post
          </button>
        )}
      </div>

      <form onSubmit={handleSearch} className="flex space-x-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search gigs"
          className="flex-1 border rounded px-3 py-2"
        />
        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">
          Search
        </button>
      </form>

      {user?.role === 'client' && (
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-3">Post a Gig</h3>
          <form className="space-y-3" onSubmit={handleCreateGig}>
            <input
              value={gigForm.title}
              onChange={(e) => setGigForm({ ...gigForm, title: e.target.value })}
              placeholder="Title"
              className="w-full border rounded px-3 py-2"
              required
            />
            <textarea
              value={gigForm.description}
              onChange={(e) => setGigForm({ ...gigForm, description: e.target.value })}
              placeholder="Description"
              className="w-full border rounded px-3 py-2"
              required
            />
            <input
              type="number"
              value={gigForm.budget}
              onChange={(e) => setGigForm({ ...gigForm, budget: e.target.value })}
              placeholder="Budget"
              className="w-full border rounded px-3 py-2"
              required
            />
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">
              Create
            </button>
          </form>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {items.map((gig) => (
          <GigCard gig={gig} key={gig._id} />
        ))}
      </div>

      {user?.role === 'client' && mine.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-3">All My Gigs (Including Assigned)</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {mine.map((gig) => (
              <GigCard gig={gig} key={gig._id} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
