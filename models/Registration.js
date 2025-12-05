const mongoose = require('mongoose');
const passportLocalMongoose =require('passport-Local-Mongoose')

const registrationSchema = new mongoose.Schema({
  fullName: {
    type: String,
  },
  email: {
    type: String,
    unique: true, // Enforces uniqueness for non-null values
  },
  phone:{
    type: String,
  },
//  password:{
//     type: String,
//   }, removed becuase we already catered for it when we defined or included the # and salt in the stockroute post route for/register line 10
   userName:{
    type: String,
  },
   role: {
    type: String,
  },
});
registrationSchema.plugin(passportLocalMongoose,{
 usernameField:"email"// this means we donot have a username or you want someone to use the email not unanme-there4 username field will point to email
})
 


module.exports=mongoose.model('Registration', registrationSchema)
//what ever added in the schema is what you have in your .pug as inputs, 
//.plugin helps to add athe slat and hash on the password
// "Registtarion is our collection-"