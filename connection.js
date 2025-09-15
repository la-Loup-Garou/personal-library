    'use strict';
require('dotenv').config();
const { MongoClient } = require('mongodb');

async function main(callback){
  

  
    const URI = process.env.DB
    const client = new MongoClient(URI);

    try{
        await client.connect()

        console.log('connected to db');

        await callback(client)

    }catch(e){
        console.log('error connecting to db', e);

        throw e
    } 
};

module.exports = main; 