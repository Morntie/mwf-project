const express = require ('express');
const router = express.Router();// line creates a new instance of the router and stores it in the variable router.You can then define routes using this router and attach them to specific parts of your application.
router.get("/", (req, res) => {
    res.render('index')
});
 //should always be the last line file in a route file: It help us to export this file so that it can use ude in oteh files
module.exports = router;