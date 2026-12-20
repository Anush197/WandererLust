if(process.env.NODE_ENV!='production')
    require('dotenv').config();

const express=require('express');
const app=express();
const port=process.env.PORT || 8080;

const ejsMate=require('ejs-mate');
const mongoose = require('mongoose');
const Listing = require('./models/listing.js');
const path=require('path');
const methodoverride=require('method-override');
const wrapAsync=require('./utils/wrapAsync.js');
const ExpressError=require('./utils/ExpressError.js');
// const {Lschema}=require('./schema.js');
const validateListing=require('./utils/validateListing.js');
const Review=require('./models/reviews.js');
const validateReview=require('./utils/validateReview.js');
const session=require('express-session');
const flash=require('connect-flash');
const MongoStore = require('connect-mongo').default;
const passport=require('passport');
const localStragety=require('passport-local');
const User=require('./models/user.js');
// const demoRouter=require('./router/demo.js');
const userRouter=require('./router/user.js');
const {isLoggedin}=require('./utils/isLoggedin.js');
const { isOwner } = require('./utils/isOwner.js');
const {isAuthor}=require('./utils/isAuthor.js');
const mbxGeocoding=require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;
const geoCodingClient = mbxGeocoding({ accessToken: mapToken });

const db_URL=process.env.ATLAS_URL;

const sc=process.env.SECRET;

const store=MongoStore.create({
    mongoUrl:db_URL,
    crypto:{
        secret:sc
    },
    touchAfter: 24 * 3600,
});

app.use(session({
    store,
    secret:sc,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true
    }
}));

app.use(flash());


app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStragety(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use(express.static(path.join(__dirname,'/public')))

app.engine('ejs',ejsMate);

app.set('view engine','ejs');
app.set('views',path.join(__dirname,'views'));

app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(methodoverride('_method'));


app.use((req,res,next)=>{
    res.locals.success=req.flash('success');
    res.locals.fail=req.flash('fail');
    res.locals.error=req.flash('error');
    res.locals.currUser=req.user;
    next();
})



main().then((res) => {
    console.log(`conection success`);
})
    .catch(err => console.log(err));

async function main() {
    await mongoose.connect(db_URL);
}





//Demo user
// app.use('/demouser',demoRouter);


//user router
app.use('/user',userRouter);

//Listing Routes

app.get('/',(req,res)=>{
    res.redirect('/listing')
})


app.get('/listing',wrapAsync( async (req,res)=>{
const allListing=   await Listing.find();
res.render('listings/index.ejs',{allListing});
    
}))


app.get('/listing/new',isLoggedin,(req,res)=>{
    res.render('listings/new.ejs');
});

app.get('/listing/:id',wrapAsync( async (req,res,next)=>{
    let {id}=req.params;

    let plisting=await Listing.findById(id).populate({path:'reviews',populate:{path:'author'}}).populate('owner');
    if (!plisting) {
    return next(new ExpressError(404, 'Listing you requested does not exist!'));
}
// console.log(plisting.reviews);

    res.render('listings/show.ejs',{plisting,mapPublicToken: process.env.MAP_PUBLIC_TOKEN});
}))

app.post('/listing', validateListing,isLoggedin ,wrapAsync(async (req, res,next) => {


   let response=await geoCodingClient.forwardGeocode({
  query: `${req.body.Listing.location}, ${req.body.Listing.country}`,
  limit: 1
})
  .send();
  

    const newListing = new Listing(req.body.Listing);
    newListing.owner=req.user._id;
    newListing.geometry=response.body.features[0].geometry;
     await newListing.save();
    req.flash('success','New listing created');
    res.redirect('/listing');
}));

app.get('/listing/:id/edit',isLoggedin,isOwner ,wrapAsync( async(req,res,next)=>{
    let {id}=req.params;
    let pListing=await Listing.findById(id); 
    if (!pListing) {
    return next(new ExpressError(404, 'Listing you requested does not exist!'));
}    
    res.render('listings/edit.ejs',{pListing});
}))

app.put('/listing/:id',validateListing,isLoggedin,isOwner,wrapAsync( async (req,res,next)=>{
    let {id}=req.params;
    await Listing.findByIdAndUpdate(id,{...req.body.Listing}, { runValidators: true });
    req.flash('success','Listing Edited')
    res.redirect(`/listing/${id}`); 
}))

app.delete('/listing/:id',isLoggedin,isOwner ,wrapAsync( async (req,res,next)=>{
    let {id}=req.params;
    let oldlist=await Listing.findById(id);
    if (!oldlist) {
        return next(new ExpressError(404, 'Listing you requested does not exist!'));
    }
    if (oldlist.reviews && oldlist.reviews.length > 0) {
        await Review.deleteMany({ _id: { $in: oldlist.reviews } });
    }
    await Listing.findByIdAndDelete(id);
    req.flash('error','Listing deleted');
    res.redirect('/listing');
}))


//Review Routes

//Review post route
app.get('/listing/:id/reviews',isLoggedin,(req,res,next)=>{
    let {id}=req.params;
    res.redirect(`/listing/${id}`);
})

app.get('/listing/:id/reviews/:reviewid',isLoggedin,(req,res,next)=>{
    let {id}=req.params;
    res.redirect(`/listing/${id}`);
})

app.post('/listing/:id/reviews',validateReview,isLoggedin,wrapAsync( async(req,res,next)=>{
    let {id}=req.params;
   let listing =await Listing.findById(id);
   if (!listing) {
    return next(new ExpressError(404, 'Listing you requested does not exist!'));
   }
   let newReview=new Review(req.body.review)
   newReview.author=req.user._id;
   listing.reviews.push(newReview);
   await newReview.save();
   await listing.save();
   req.flash('success','Review created')
   res.redirect(`/listing/${id}`);
}))


//Review delete route
app.delete('/listing/:id/reviews/:reviewid',isLoggedin,isAuthor,wrapAsync(async(req,res)=>{
    let {id,reviewid}=req.params;
    await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewid}});
   await Review.findByIdAndDelete(reviewid)
   req.flash('error','Review deleted')
   res.redirect(`/listing/${id}`);
}))



//Error middlewares
app.use((req,res,next)=>{
    next(new ExpressError(404,'Page not Found'));
})

app.use((err,req,res,next)=>{
    let {status=500,message='Something went wrong'}=err;
    // res.status(status).send(message);
    res.status(status).render('error.ejs',{err});
})
app.listen(port,()=>{console.log('Server started');
})