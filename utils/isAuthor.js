
const Review=require('../models/reviews.js');
const wrapAsync = require('./wrapAsync.js');

    module.exports.isAuthor=wrapAsync(async(req,res,next)=>{
        let {id,reviewid}=req.params;
    let review=await Review.findById(reviewid).populate('author');
    if (!review) {
            req.flash('fail', 'Review does not exist');
            return res.redirect(`/listing/${id}`);
        }
    if(!review.author||!(review.author._id.equals(req.user._id)))
    {
    req.flash('fail','You are not the author of this review')
   return  res.redirect(`/listing/${id}`);
    }
next();
})

