const router = require('express').Router();
const { listGigs, createGig, getGigById, myGigs } = require('../controllers/gig.controller');
const { protect, optionalAuth } = require('../middlewares/auth.middleware');

router.get('/', optionalAuth, listGigs);
router.get('/mine', protect, myGigs);
router.post('/', protect, createGig);
router.get('/:id', optionalAuth, getGigById);

module.exports = router;
