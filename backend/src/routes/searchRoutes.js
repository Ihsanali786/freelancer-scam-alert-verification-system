const express = require('express');
const { searchClients, getClientDetails, getTrendingScams } = require('../controllers/searchController');

const router = express.Router();

router.get('/', searchClients);
router.get('/trending', getTrendingScams);
router.get('/:id', getClientDetails);

module.exports = router;