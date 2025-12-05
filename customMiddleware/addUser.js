//they are middlewares that are open source, but we can also create our own
//ensure user is authenticated: This middleware file is an autorization middleware, Mnager access and sales agent acces
//MiddlewareOne:
exports.ensureAuthenticated = (req, res, next)=>{
    if(req.session.user){// this means if this user has a session then-in the result part return go to the next oart or else redirect the user to the login pag
        return next()// 
    }
    res.redirect("/login")// if someone isnot login theey are redirected to this
}
//the above middleware declares ensureAuthenticated

// Ensure user is a Manager
exports.ensureManager =(req, res, next) => {
    if(req.session.user && req.session.user.role === "Manager"){
return next()
    }
    res.redirect("/")  // if they arenot Manager and they access they data or pages, it throws then back to the redirect page. You can add a flash message (You donot have access to this page pls
}// can throw a erro message as well

//MiddlewareThree:Ensure user is a Sales agent
exports.ensureSalesagent =(req, res, next) => {
    if(req.session.user && req.session.user.role === "SalesAgent"){
return next()
    }
    res.redirect("/") } 