const Listing = require("../models/listing");
const wrapAsync = require("./wrapAsync");

    module.exports.isOwner=wrapAsync(async(req,res,next)=>{
        let {id}=req.params;
    let tempuser=await Listing.findById(id).populate('owner');
    if(!(tempuser.owner._id.equals(req.user._id)))
    {
    req.flash('fail','You are not the owner of this listing')
   return  res.redirect(`/listing/${id}`);
    }
next();
})