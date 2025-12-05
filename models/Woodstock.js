const mongoose = require('mongoose');

const woodstockSchema = new mongoose.Schema({
  woodName: {
    type: String,
  },
   woodType: {
    type: String,
  },
   quantity: {
    type: Number,
  },
   woodPrice: {
    type: Number,
  },
    woodCost: {
    type: Number,
  },
   supplierName: {
    type: String,
  },
   date: {
    type: Date,
  },
   quality: {
    type: String,
  },
  //  color: {
  //   type: String,
  // },
   dimensions: {
    type: String,
  },
  woodimage:{
    type: String,
  }
});
module.exports=mongoose.model('WoodStock', woodstockSchema)
