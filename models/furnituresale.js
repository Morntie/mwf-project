const mongoose = require('mongoose');
const Registration = require('./Registration');

const furnituresaleSchema = new mongoose.Schema({
  customerName: {
    type: String,
  },
  productName:{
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
module.exports=mongoose.model('FurnitureSale', furnituresaleSchema)
//what ever added in the schema is what you have in your .pug as inputs, 
