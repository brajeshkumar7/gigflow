const mongoose = require('mongoose');
const Bid = require('../models/Bid');
const Gig = require('../models/Gig');
const { notifyUser } = require('../config/socket');

const createBid = async (req, res) => {
  const { gigId, message, price } = req.body;

  if (!gigId) return res.status(400).json({ message: 'gigId is required' });

  const gig = await Gig.findById(gigId);
  if (!gig) return res.status(404).json({ message: 'Gig not found' });
  if (String(gig.ownerId) === String(req.user._id)) {
    return res.status(400).json({ message: 'Owners cannot bid on own gig' });
  }
  if (gig.status !== 'open') {
    return res.status(400).json({ message: 'Gig is not open for bidding' });
  }

  const bid = await Bid.create({
    gigId,
    freelancerId: req.user._id,
    message,
    price,
  });
  res.status(201).json({ bid });
};

const getBidsForGig = async (req, res) => {
  const { gigId } = req.params;
  const gig = await Gig.findById(gigId);
  if (!gig) return res.status(404).json({ message: 'Gig not found' });
  if (String(gig.ownerId) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Not allowed' });
  }
  const bids = await Bid.find({ gigId }).populate('freelancerId', 'name email');
  res.json({ bids });
};

const hireBid = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const bid = await Bid.findById(req.params.bidId).session(session);
    if (!bid) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Bid not found' });
    }

    const gig = await Gig.findById(bid.gigId).session(session);
    if (!gig) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Gig not found' });
    }
    if (String(gig.ownerId) !== String(req.user._id)) {
      await session.abortTransaction();
      return res.status(403).json({ message: 'Not allowed' });
    }
    if (gig.status === 'assigned') {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Gig already assigned' });
    }

    gig.status = 'assigned';
    gig.hiredBidId = bid._id;
    bid.status = 'hired';

    await bid.save({ session });
    await gig.save({ session });
    await Bid.updateMany(
      { gigId: bid.gigId, _id: { $ne: bid._id } },
      { $set: { status: 'rejected' } },
      { session }
    );

    await session.commitTransaction();

    notifyUser(bid.freelancerId, 'hired', {
      gigId: gig._id,
      gigTitle: gig.title,
    });

    res.json({ 
      message: 'Freelancer hired', 
      bidId: bid._id,
      gigId: gig._id,
      gig: {
        _id: gig._id,
        status: gig.status,
        title: gig.title
      }
    });
  } catch (err) {
    await session.abortTransaction();
    console.error(err);
    res.status(500).json({ message: 'Hiring failed' });
  } finally {
    session.endSession();
  }
};

module.exports = { createBid, getBidsForGig, hireBid };
