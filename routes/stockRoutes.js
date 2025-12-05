const express = require('express');
const router = express.Router();
const multer = require('multer');
// const connecEnsureLogin = require('connect-ensure-login');removing it because we are using one inquired by our customised one(ensureAuthenticated) line 8
const connecEnsureLogin = require('connect-ensure-login');
const FurnitureStock = require("../models/Furniturestock")
const WoodStock = require("../models/Woodstock")
const{ensureAuthenticated, ensureManager, ensureSalesagent} = require("../customMiddleware/addUser");//This is distructuring meaning you can pick out some items you want to use rather picking everyting. So this line pick a few from our customise middleware folder(ended up exporting all)

//Image upload configs
var storage = multer.diskStorage({
    destination: (req, file, cb)=> {
      cb(null, 'public/images/uploads')
    },
    filename: (req, file, cb)=> {
      cb(null, file.originalname)
    }
})
var upload = multer({ storage: storage })

// connecEnsureLogin.ensureLoggedIn()-we delete this sinceit catered for in the line  23

router.get("/registerFurniture", ensureAuthenticated,async(req, res) =>{
    res.render("addfurniture");
});
//ensureAuthenticated, ensureManager to add it back to line 23: add to line 27 upload.single('furnitureimage'),
router.post("/registerFurniture", async (req, res) => { //upload.single function dteremines that we shall upload one file/image
    try {
        const furniture = new FurnitureStock(req.body)
        // furniture.furnitureimage = req.file.path req.body-means take all teh data to teh Db but this line means this send the imag to the file not the DB and teh DB will have the file path-destnation of the filename.
        console.log(furniture)
        await furniture.save()
        res.redirect('/registeredFurniture')//read and add flash messages
    } catch (error) {
        console.error(error);
    }
});
// ensureAuthenticated, ensureManager,

router.get("/registerWood", (req,res) =>{
    res.render("addwood");
});

router.post("/registerWood", (req, res) => {
    const wood = new WoodStock(req.body)
    console.log(wood)
    wood.save()
    res.redirect("/registeredWood")
});

router.get("/registeredFurniture", ensureAuthenticated, async(req, res) => {
    try{
        const furnitureReg = await FurnitureStock.find();// we add awiat b's we are dealing with post from the DB to the front end. find func returns everything in that database
        res.render("furniturestock", { 
            user: req.session.user,
            furnitureReg
        }); //Assgn.read about flash messages and implement. when addfurniture renders, furnitureReg picks the data
    }catch(error){
    console.error("Error getting fruniture from the DB")
    res.redirect("/")//choose a meaningful route with time depending on what you have
}
});



// get furniture stock to update: Data to look at and from last week Friday
// router.get("/furniture/:id", async (req, res) => {
//   try {
//     const furniture = await FurnitureStock.findOne({ _id: req.params.id });
//     res.render("update_furniture", {tem:furniture});
//   } catch (error) {
//     res.status(400).send('Unable to find data from the database')
//   console.log(error)
//     }
// });

// router.post("/furniture/:id", async (req, res) => {
//   try {
//     await FurnitureStock.findByIdAndUpdate({ _id: req.query.id }, req.body);
//     res.redirect("/registeredFurniture");
//   } catch (error) {
//     res.status(400).send("Unable to find furniture from the database");
//     console.log(error);
//   }
// });




router.get("/registeredWood", ensureAuthenticated, async(req, res) => {
    try {
        const woodReg = await WoodStock.find();
        console.log("Fetched wood:", woodReg);
        res.render("woodstock", {
            user: req.session.user,
            woodReg
        });
    } catch (error) {
        console.error("Error getting wood from the DB:",error.message)
         console.error(error.stack);
    res.redirect("/")//choose a meaningful route with time depending on what you have   
    }
});
module.exports = router;