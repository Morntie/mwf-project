const express = require('express'); //imports the modules/files for json
const router = express.Router();
const passport = require("passport");

//Models imports
const Registration = require('../models/Registration');
const WoodStock = require("../models/Woodstock")
const WoodSale = require("../models/WoodSale")
const furnitureSale = require("../models/FurnitureSale")
const FurnitureStock = require("../models/Furniturestock")
const { ensureAuthenticated, ensureManager, ensureSalesagent } = require("../customMiddleware/addUser");

// add route for the adduser access
router.get("/register", (req, res) => {
    res.render("addUser");
});

//used to save inputs form teh user to the database
router.post("/register", async (req, res) => {
    try {
        const newUser = new Registration(req.body)
        console.log(newUser)//isnot neccessary since teh data is going to the DB
        let user = await Registration.findOne({//we are trying to find a user in teh DB that has this email we singing in with
            email: req.body.email//we compare the 1st email with req.body.email- 1st email is one captured in teh email, req.body.email is teh one used to sign up. This finds out if they are simillar or the same, if yes then they cannot be registered 
        })
        if (user) {//if user is present or exists in DB
            return res.status(400).send("Not registered user already exists");
        } else {// no user is found then register the user
            await Registration.register(newUser, req.body.password, (error) => {
                if (error) {
                    throw error;
                }
            })
            res.redirect("/registeredUser")
        }
    } catch (error) {
        console.error(error.message)
        res.status(400).send("Sorry page not found/you have no access")
    }
});

router.get("/registeredUser", ensureAuthenticated, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1; // Current page
        const limit = 10; // Number of users per page
        const skip = (page - 1) * limit;

        // Fetch paginated users
        const userReg = await Registration.find()
            .sort({ $natural: -1 })
            .skip(skip)
            .limit(limit);

        // Get total count of users
        const totalUsers = await Registration.countDocuments();


        // Calculate total pages
        const totalPages = Math.ceil(totalUsers / limit);

        res.render("manageUsers", {  
            user: req.session.user, 
            userReg, 
            currentPage: 
            page, 
            totalPages, 
            totalUsers, 
            skip });

    } catch (error) {
        console.log("Error getting user fro DB")
        res.status(400).send("Unable to get users form teh DB"); //you can use this line or res. redirect but not both
    }
});

router.get("/login", (req, res) => {
    res.render("login")
});

router.get("/logout", (req, res) => {
    if (req.session) {
        req.session.destroy((error) => {
            if (error) {
                return res.status(500).send("Error logging Out")
            }
            res.redirect("/");
        })
    }
});


router.post("/login", passport.authenticate("local", { failureRedirect: "/login" }), (req, res) => {
    req.session.user = req.user//find a user who has a session and if they have successfully logined in. req.user(is a person who has a session)
    console.log(req.user)
    if (req.user.role === "Manager") {
        res.redirect("/dashboard")//can be the redirect the you want the user to be redirected to like manager dashboard
    } else if (req.user.role === "SalesAgent") {// this must be one of the roles you defined in your forms 
        res.redirect("/agentsdashboard")//can be the redirect the you want the user to be redirected to like salesagent dashboard
    } else {
        res.render('noneuser')// if no role the user recieves this mesage in the pag file
    }
});

router.get("/logout", (req, res) => {
    if (req.session) {// checks if there is a sssion if yes it run the code below the ir session is ended and user is redirected to the index page
        req.session.destroy((error) => {
            if (error) {
                return res.status(500).send("Error logging Out")
            }
            res.redirect("/");
        })
    }
});

router.get("/registeredUser", async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1; // Current page
        const limit = 10; // Number of users per page
        const skip = (page - 1) * limit;

        // Fetch paginated users
        const userReg = await Registration.find()
            .sort({ $natural: -1 })
            .skip(skip)
            .limit(limit);

        // Get total count of users
        const totalUsers = await Registration.countDocuments();


        // Calculate total pages
        const totalPages = Math.ceil(totalUsers / limit);

        res.render("manageUsers", { userReg, currentPage: page, totalPages, totalUsers, skip });

    } catch (error) {
        console.log("Error getting user fro DB")
        res.status(400).send("Unable to get users form teh DB"); //you can use this line or res. redirect but not both
    }
});

router.get("/dashboard", ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        //Expenses for buying wood stock
        let totalHardWood = await WoodStock.aggregate([
            { $match: { woodType: 'hardwood' } },
            {
                $group: {
                    _id: null,
                    totalQuantity: { $sum: '$quantity' },
                    totalCost: { $sum: { $multiply: ['$woodPrice', '$quantity'] } }
                }
            }
        ])
        let totalSoftWood = await WoodStock.aggregate([
            { $match: { woodType: 'softwood' } },
            {
                $group: {
                    _id: null,
                    totalQuantity: { $sum: '$quantity' },
                    totalCost: { $sum: { $multiply: ['$woodPrice', '$quantity'] } }
                }
            }
        ])
        let totalTimber = await WoodStock.aggregate([
            { $match: { woodType: 'timber' } },
            {
                $group: {
                    _id: null,
                    totalQuantity: { $sum: '$quantity' },
                    totalCost: { $sum: { $multiply: ['$woodPrice', '$quantity'] } }
                }
            }
        ])
        let totalPoles = await WoodStock.aggregate([
            { $match: { woodType: 'poles' } },
            {
                $group: {
                    _id: null,
                    totalQuantity: { $sum: '$quantity' },
                    totalCost: { $sum: { $multiply: ['$woodPrice', '$quantity'] } }
                }
            }
        ])
        totalHardWood = totalHardWood[0] ?? { totalQuantity: 0, totalCost: 0 }// stops crashing incase is zero stock
        totalSoftWood = totalSoftWood[0] ?? { totalQuantity: 0, totalCost: 0 }
        totalTimber = totalTimber[0] ?? { totalQuantity: 0, totalCost: 0 }
        totalPoles = totalPoles[0] ?? { totalQuantity: 0, totalCost: 0 }

        //Get all sales
        const woodSales = await WoodSale.find().populate('salesAgent', 'fullName')
        const furnitureSales = await furnitureSale.find().populate('salesAgent', 'fullName')
        const totalSales = woodSales.length + furnitureSales.length
        //Get all stock
        const woodStocks = await WoodStock.find()
        const furnitureStocks = await FurnitureStock.find()

        //calculate revenue
        const woodRevenue = woodSales.reduce((sum, sale) => sum + sale.totalPrice, 0)
        const furnitureRevenue = furnitureSales.reduce((sum, sale) => sum + sale.totalPrice, 0)
        const totalRevenue = woodRevenue + furnitureRevenue;

        //Calculate expenses(From purchase of wood stock)
        const woodExpenses = woodStocks.reduce((sum, stock) => sum + (stock.woodPrice * stock.quantity), 0)
        const furnitureExpenses = furnitureStocks.reduce((sum, stock) => sum + (stock.costPrice * stock.quantity), 0)
       const totalExpenses = woodExpenses +furnitureExpenses;
        //Calculate profit
        const grossProfit = totalRevenue - totalExpenses;
        //low stock alerts
        const lowWoodStock = woodStocks.filter(stock => stock.quantity < 10);
        const lowFurnitureStock = furnitureStocks.filter(stock => stock.quantity < 10);

        
        res.render("managerDashboard", {
            user: req.session.user,
            totalHardWood,
            totalSoftWood,
            totalTimber,
            totalPoles,
            totalRevenue,
            woodExpenses,
            woodRevenue,
            grossProfit,
            lowWoodStock,
            lowFurnitureStock,
            totalSales,
            furnitureSales,
            furnitureRevenue,
            furnitureExpenses,
            totalExpenses
        });
    } catch (error) {
        console.error("Dashboard Error:", error.message);
        res.status(500).send("Something went wrong loading the dashboard.");
    }
}); //mapping currentuser to a user who has logined-(its a must to login)

router.get("/agentsdashboard",ensureAuthenticated, async (req, res) => {  
    try {
        //Expenses for buying wood stock
        let totalHardWood = await WoodStock.aggregate([
            { $match: { woodType: 'hardwood' } },
            {
                $group: {
                    _id: null,
                    totalQuantity: { $sum: '$quantity' },
                    totalCost: { $sum: { $multiply: ['$woodPrice', '$quantity'] } }
                }
            }
        ])
        let totalSoftWood = await WoodStock.aggregate([
            { $match: { woodType: 'softwood' } },
            {
                $group: {
                    _id: null,
                    totalQuantity: { $sum: '$quantity' },
                    totalCost: { $sum: { $multiply: ['$woodPrice', '$quantity'] } }
                }
            }
        ])
        let totalTimber = await WoodStock.aggregate([
            { $match: { woodType: 'timber' } },
            {
                $group: {
                    _id: null,
                    totalQuantity: { $sum: '$quantity' },
                    totalCost: { $sum: { $multiply: ['$woodPrice', '$quantity'] } }
                }
            }
        ])
        let totalPoles = await WoodStock.aggregate([
            { $match: { woodType: 'poles' } },
            {
                $group: {
                    _id: null,
                    totalQuantity: { $sum: '$quantity' },
                    totalCost: { $sum: { $multiply: ['$woodPrice', '$quantity'] } }
                }
            }
        ])
        totalHardWood = totalHardWood[0] ?? { totalQuantity: 0, totalCost: 0 }// stops crashing incase is zero stock
        totalSoftWood = totalSoftWood[0] ?? { totalQuantity: 0, totalCost: 0 }
        totalTimber = totalTimber[0] ?? { totalQuantity: 0, totalCost: 0 }
        totalPoles = totalPoles[0] ?? { totalQuantity: 0, totalCost: 0 }

        //Get all sales
        const woodSales = await WoodSale.find().populate('salesAgent', 'fullName')
        const furnitureSales = await furnitureSale.find().populate('salesAgent', 'fullName')
        const totalSales = woodSales.length + furnitureSales.length
        //Get all stock
        const woodStocks = await WoodStock.find()
        const furnitureStocks = await FurnitureStock.find()

        //calculate revenue
        const woodRevenue = woodSales.reduce((sum, sale) => sum + sale.totalPrice, 0)
        const furnitureRevenue = furnitureSales.reduce((sum, sale) => sum + sale.totalPrice, 0)
        const totalRevenue = woodRevenue + furnitureRevenue;

        //Calculate expenses(From purchase of wood stock)
        const woodExpenses = woodStocks.reduce((sum, stock) => sum + (stock.woodPrice * stock.quantity), 0)
        //Calculate profit
        const grossProfit = totalRevenue - woodExpenses;
        //low stock alerts
        const lowWoodStock = woodStocks.filter(stock => stock.quantity < 10);
        const lowFurnitureStock = furnitureStocks.filter(stock => stock.quantity < 10);
        
        res.render("agentsdashboard", {
            user: req.session.user,
            totalHardWood,
            totalSoftWood,
            totalTimber,
            totalPoles,
            totalRevenue,
            woodExpenses,
            grossProfit,
            lowWoodStock,
            lowFurnitureStock,
            totalSales,
            furnitureSales,
            furnitureRevenue
        });
    } catch (error) {
        console.error("Dashboard Error:", error.message);
        res.status(500).send("Something went wrong loading the dashboard.");
    }
    });

router.get("/profile", ensureAuthenticated, async(req, res) => {
    await Registration.findByIdAndUpdate(req.session.user._id, req.body);
    res.render("profile");
});

router.get('/editUser/:id', (req, res) => {
    const userId = req.params.id;
    res.send(`Serving the edit page for user ID: ${userId}`); 
});


router.get('/deleteUser/:id', (req, res) => { 
    const userId = req.params.id;
    res.redirect('/registeredUser'); 
});


module.exports = router;
