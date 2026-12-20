const express=require('express');
const User=require('../models/user.js');

const router=express.Router();

router.get('/',async(req,res)=>{
   let fakeUser=new User({
    email:"abc@gmial.com",
    username:"KanakSaxena"
   });

   let registeredUser=await User.register(fakeUser,'heeeeeee');
   res.send(registeredUser);
})
module.exports=router;