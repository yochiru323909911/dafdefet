const express = require('express');
const { createBookHandler, getBooksHandler } = require('./books.controller');

const router = express.Router();

router.post('/', createBookHandler);

router.get('/', getBooksHandler);

module.exports = router;