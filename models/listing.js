const mongoose=require('mongoose');
const Schema= mongoose.Schema;
const defaultUrl="https://www.industrialempathy.com/img/remote/ZiClJf-1920w.jpg";


const listingSchema=new Schema({
    title:{
        type:String,
    },
    description:String,

    //set and get function in image
    image:
    {
         filename: {
        type: String,
        default: "listingimage"
    },
    url: {
        type: String,
        default: "https://www.industrialempathy.com/img/remote/ZiClJf-1920w.jpg",
        set :(v)=>v===""?defaultUrl:v ,
    }
    },
    price:Number,
    location:String,
    country:String,
    reviews:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:'Review'
        }
    ],

    owner:{
        type:Schema.Types.ObjectId,
        ref: 'User'
    },

    geometry: {
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
});

const Listing=mongoose.model('Listing',listingSchema);
module.exports=Listing;

