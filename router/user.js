const express=require('express');
const User=require('../models/user.js');
const wrapAsync = require('../utils/wrapAsync.js');
const passport=require('passport');
const { isLoggedin, saveUrl } = require('../utils/isLoggedin.js');

const router=express.Router({mergeParams:true});

router.get('/signup',(req,res)=>{
    res.render('users/signup.ejs');
})

router.post('/signup', async(req,res,next)=>{
    try{
        let {username,email,password}=req.body;
    const newuser=new User({email,username});
   let registeredUser= await User.register(newuser,password);
//    req.flash('success','Welcome to wanderelust');
//    res.redirect('/listing')
     req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }
            req.flash('success', 'Welcome to Wanderlust!');
            res.redirect('/listing');
        });
    } catch(e)
    {
        req.flash('fail',e.message);
        res.redirect('/user/signup');
    }
})



router.get('/login',(req,res)=>{
    res.render('users/login.ejs');
})

router.post('/login', saveUrl,passport.authenticate('local',{failureRedirect:'/user/login',failureFlash:true}),async(req,res)=>{
    req.flash('success','Logged in !! Welcome Back')
    res.redirect(res.locals.redirectUrl);
})

router.get('/logout',isLoggedin,(req,res,next)=>{
    req.logout((err)=>{
        if(err)
            return next(err);
        req.flash('success','Logged out !!')
        res.redirect('/listing');
    })
})

module.exports=router;