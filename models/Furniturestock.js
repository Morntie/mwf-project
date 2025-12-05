const mongoose = require('mongoose');

const furniturestockSchema = new mongoose.Schema({
  name: {
    type: String,
  },
   type: {
    type: String,
  },
   quantity: {
    type: Number,
  },
    costPrice: {
    type: Number,
  },
   productPrice: {
    type: Number,
  },
    supplier: {
    type: String,
  },
   date: {
    type: Date,
  },
   quality: {
    type: String,
  },
   color: {
    type: String,
  },
   dimensions: {
    type: String,
  },
  // woodimage:{
  //   type: String,
  // }
});
module.exports=mongoose.model('FurnitureStock', furniturestockSchema)
//what ever added in the schema is what you have in your .pug as inputs, 