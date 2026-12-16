const express = require('express');
const { createBookHandler } = require('./books.controller');

const router = express.Router();

router.post('/', createBookHandler);

module.exports = router;