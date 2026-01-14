const Gig = require('../models/Gig');
const Bid = require('../models/Bid');

const listGigs = async (req, res) => {
  const { q } = req.query;
  const query = { status: 'open' };
  
  // If user is logged in and is a client, only show their own gigs
  if (req.user && req.user.role === 'client' && req.user._id) {
    query.ownerId = req.user._id;
  }
  
  // If user is a freelancer or not logged in, show all open gigs
  // (query already has status: 'open', and ownerId is only added for clients)
  
  if (q) query.title = { $regex: q, $options: 'i' };
  
  const gigs = await Gig.find(query).sort({ createdAt: -1 });
  res.json({ gigs });
};

const createGig = async (req, res) => {
  if (req.user.role !== 'client') {
    return res.status(403).json({ message: 'Only clients can create gigs' });
  }
  const { title, description, budget } = req.body;
  const gig = await Gig.create({
    title,
    description,
    budget,
    ownerId: req.user._id,
  });
  res.status(201).json({ gig });
};

const getGigById = async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) return res.status(404).json({ message: 'Gig not found' });

  // If user is a client, they can only view their own gigs
  if (req.user && req.user.role === 'client' && String(gig.ownerId) !== String(req.user._id)) {
    return res.status(403).json({ message: 'You can only view your own gigs' });
  }

  let bids = [];
  if (req.user && String(gig.ownerId) === String(req.user._id)) {
    bids = await Bid.find({ gigId: gig._id }).populate('freelancerId', 'name email');
  }

  res.json({ gig, bids });
};

const myGigs = async (req, res) => {
  if (req.user.role !== 'client') {
    return res.status(403).json({ message: 'Only clients can view their gigs' });
  }
  const gigs = await Gig.find({ ownerId: req.user._id });
  res.json({ gigs });
};

module.exports = { listGigs, createGig, getGigById, myGigs };
