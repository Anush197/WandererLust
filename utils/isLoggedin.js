module.exports.isLoggedin=(req,res,next)=>{
    if(!req.isAuthenticated())
    {
        req.session.redirectUrl=req.originalUrl;
        req.flash('error','Logging is required')
       return  res.redirect('/user/login');
    }
    next();
}

module.exports.saveUrl=(req,res,next)=>{
    if(req.session.redirectUrl)
    res.locals.redirectUrl=req.session.redirectUrl;
     else
        res.locals.redirectUrl='/listing';
    next();
}