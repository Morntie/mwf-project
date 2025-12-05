//1. dependencies
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require("path")
const mongoose = require('mongoose');// mongoose is a depensecy that help us connect the DB
const passport = require('passport');
const connectEnsureLogin = require('connect-ensure-login');
require('dotenv').config();// helps to expose the .env services in or file. without this the database connection will not work

//Model imports
const Registration = require("./models/Registration.js");

//Routes imports declarations
const indexRoutes = require('./routes/indexRoutes.js');
const authenticationRoutes = require('./routes/authRoutes');
const salesRoutes = require('./routes/salesRoutes.js')
const stockRoutes = require('./routes/stockRoutes.js')

//2. Instantiations: This defines and insitialise "app" & port(Shd be at start of the app). WHY: 
const app = express();
const port = 3001;//port number required to run the server 

//3. Configurations 
//Database connections
mongoose.connect(process.env.MONGO_URI);//process is a process running on my computre: This line connects to the DB
mongoose.connection// this checks if there is a connection
    .once('open', () => {
        console.log('mongoose connection open')
    })
    .on("error", (error) => {
        console.error(`connection error:${error.message}`)
    });



// ... other middleware (like body-parser, etc.)

//4. Middleware
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));

// Session middleware configuration
app.use(session({
    secret: 'your_secret_key', // A secret string used to sign the session ID cookie
    resave: false,             // Prevents the session from being saved back to the session store
    saveUninitialized: false   // Prevents "empty" sessions from being saved to the store
}));

passport.use(Registration.createStrategy());// helpos us create a stragedy that we are going to use for authentication and which is "local stratege"
passport.serializeUser(Registration.serializeUser()); //Registration is our model 
passport.deserializeUser(Registration.deserializeUser());

//set view engine to pug
app.set('view engine', 'pug');// setting pug as the view engine-meaning the files shall only look for .pug files
app.set('views', path.join(__dirname, 'views')); //set view to be found in teh folder called "view" its very case senstive: Specifiying the views directory

//passport session
app.use(passport.initialize());
app.use(passport.session());

//5. Routes
app.use('/', indexRoutes);
app.use('/', authenticationRoutes);
app.use('/', salesRoutes);
app.use('/', stockRoutes);

// Connect flash middleware
app.use(flash());

// Make flash messages available to all your view templates
app.use((req, res, next) => {
    res.locals.successMessage = req.flash("successMessage"); //flash msgs are availed under the session config
    res.locals.errorMessage = req.flash("errorMessage");
    next(); //
});

//6.Bootstrapping Server:last line in every server file.
app.listen(port, () => console.log(`listening on port ${port}`));