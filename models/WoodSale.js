const mongoose = require('mongoose');

const woodSaleSchema = new mongoose.Schema({
  customerName: {
    type: String,
  },
  productName:{
    type: String,
  },
  category:{
    type: String,
  },
  quantity:{
    type: Number,
  },
  salePrice: {
    type: Number,
  },
  dateSold: {
    type: Date,
  },
  paymentType:{
    type: String,
  },
 salesAgent:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Registration"
  },
 transportProvided:{
    type: Boolean,
    default: false
  },
 totalPrice:{
    type: Number,
  },
});
module.exports=mongoose.model('WoodSale', woodSaleSchema)