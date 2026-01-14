const router = require('express').Router();
const { createBid, getBidsForGig, hireBid } = require('../controllers/bid.controller');
const { protect } = require('../middlewares/auth.middleware');

router.post('/', protect, createBid);
router.get('/:gigId', protect, getBidsForGig);
router.patch('/:bidId/hire', protect, hireBid);

module.exports = router;
