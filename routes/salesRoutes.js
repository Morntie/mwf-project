const express = require('express');
const router = express.Router();
const FurnitureStock = require("../models/Furniturestock")
const WoodStock = require("../models/Woodstock")
const WoodSale = require("../models/WoodSale")
const furnitureSale = require("../models/FurnitureSale")
const flash = require("connect-flash")
const { ensureAuthenticated, ensureManager, ensureSalesagent } = require("../customMiddleware/addUser");//This is distructuring meaning you can pick out some items you want to use rather picking everyting. So this line pick a few from our customise middleware folder(ended up exporting all)

// router.get("/orders", async (req, res) => {
//     try {
//         res.render("orders");
//     } catch (error) {

//     }

// });
router.get("/furnitureSold", ensureAuthenticated, async (req, res) => {
    try {
        const furnitureSoldItems = await furnitureSale.find()
             .populate("salesAgent", "fullName");;
        res.render("furnituresold", { 
            user: req.session.user,
            furnitureSoldItems });
    } catch (error) {
        console.error("Error getting fruniture from the DB")
        res.redirect("/sales")
    }
});
router.get("/sales", ensureAuthenticated,async (req, res) => {
    try {
        const woodSoldItems = await WoodSale.find()
            .populate("salesAgent", "fullName");// this allows the display of the user name rather than the id- .populate ask teh server to go the DB and fetch the fullname of object slaesAgent
        res.render("sales", {
            user: req.session.user,
            woodSoldItems 
        });
    } catch (error) {
        console.error("Error getting stock from the DB")
        res.redirect("/sales")
    }
});
router.get("/recordFurnitureSale", ensureAuthenticated, async (req, res) => {
    try {
        const furnitureItems = await FurnitureStock.find()
        res.render("furnituresales", {furnitureItems});
    } catch (error) {
        console.error(error.message)
    }
});
router.post("/recordFurnitureSale", ensureAuthenticated, async (req, res) => {
    try {
        const { customerName, productName, quantity, salePrice, dateSold, paymentType, transportProvided } = req.body;
        const stocks = await FurnitureStock.find({name: productName })// name is productName is sales-form or sales-module(Find in the stcok collection all items.name is == productName
        if (!stocks || stocks.length === 0)
            return res.status(400).send("Stock not enough");
        const totalAvailable = stocks.reduce((sum, stock) => sum + stock.quantity, 0)
        if (totalAvailable < Number(quantity))
            return res.status(400).send("Insufficient stock")
        let total = salePrice * Number(quantity)
        if (transportProvided)
            total *= 1.05;
        const sale = new furnitureSale({
            customerName,
            productName,
            quantity,
            salePrice,
            dateSold,
            paymentType,
            transportProvided: !!transportProvided,
            salesAgent: req.user._id,
            totalPrice: total
        })
        await sale.save();
        let remainingToDeduct = Number(quantity)
        for (const stock of stocks) {
            if (remainingToDeduct <= 0) break;
            const dedcuctFromThis = Math.min(stock.quantity, remainingToDeduct)
            stock.quantity -= dedcuctFromThis
            remainingToDeduct -= dedcuctFromThis
            await stock.save();
        }
        // req.flash("successMessage", "Sale successfully recorded!") //successMessage is the key we give to our success msg
        res.redirect("/furnitureSold")
    } catch (error) {
        // req.flash("errorMessage", "Sale wasnot recorded. Please try again.");
        res.redirect('/recordfurniture');
        console.error(error.message);
    }
});


router.get("/recordWoodSale", ensureAuthenticated, async (req, res) => {
    try {
        const woodItems = await WoodStock.find();
        res.render("woodsales", { woodItems });
    } catch (error) {
        console.error(error.message)
    }
});
router.post("/recordWoodSale", ensureAuthenticated, async (req, res) => {
    try {
        const { customerName, productName, quantity, salePrice, dateSold, paymentType, transportProvided } = req.body;
        //find all wood stock with the wood name
        const stocks = await WoodStock.find({ woodName: productName })
        if (!stocks || stocks.length === 0)
            return res.status(400).send("Stock not enough");
        //Calculate total available quantity across all stock entries
        const totalAvailable = stocks.reduce((sum, stock) => sum + stock.quantity, 0)
        if (totalAvailable < Number(quantity))
            return res.status(400).send("Insufficient stock")
        //Calculate total price
        let total = salePrice * Number(quantity)
        if (transportProvided)
            total *= 1.05;
        const sale = new WoodSale({
            customerName,
            productName,
            quantity,
            salePrice,
            dateSold,
            paymentType,
            transportProvided: !!transportProvided,
            salesAgent: req.user._id,
            totalPrice: total
        })
        await sale.save();
        //deduct quantity sold from stock 
        let remainingToDeduct = Number(quantity)
        for (const stock of stocks) {
            if (remainingToDeduct <= 0) break;
            const dedcuctFromThis = Math.min(stock.quantity, remainingToDeduct)
            stock.quantity -= dedcuctFromThis
            remainingToDeduct -= dedcuctFromThis
            await stock.save();
        }
        // req.flash("successMessage", "Sale successfully recorded!") //successMessage is the key we give to our success msg
        res.redirect("/sales")
    } catch (error) {
        // req.flash("errorMessage", "Sale wasnot recorded. Please try again.");
        res.redirect('/recordWoodSale');
        console.error(error.message);
    }
});

module.exports = router;