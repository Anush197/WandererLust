
require('dotenv').config({
    path: require('path').join(__dirname, '../.env')
});

const mongoose = require('mongoose');
const data = require('./data.js');
const Listing = require('../models/listing.js');

const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');

const geoCodingClient = mbxGeocoding({
    accessToken: process.env.MAP_TOKEN
});

main()
    .then(() => {
        console.log('Connection success');
        return initDB();
    })
    .catch(err => console.log(err));

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/wandererlust');
}

const initDB = async () => {

    const updatedData = await Promise.all(
        data.data.map(async (obj) => {

            let response = await geoCodingClient.forwardGeocode({
                query: `${obj.location}, ${obj.country}`,
                limit: 1
            }).send();

            if (!response.body.features.length) {
                throw new Error(`Location not found: ${obj.location}`);
            }

            return {
                ...obj,
                owner: '6b1f9b20bb20c97f3b8901bb',
                geometry: response.body.features[0].geometry
            };
        })
    );

    await Listing.deleteMany({});
    await Listing.insertMany(updatedData);

    console.log('Data was initialized');
};