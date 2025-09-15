/*
*
*
*       Complete the API routing below
*       
*       
*/

'use strict';

const { status } = require("express/lib/response");
const { ObjectId } = require('mongodb');

module.exports = function (app, myDataBase) {

console.log('Database instance:', myDataBase);

  app.route('/api/books')
    .get( async function (req, res){
     try{
      //response will be array of book objects
      let books = await myDataBase.find({}).toArray()
      
      //maps what format array will take
      let booksWithcommentCount = books.map(book => ({
        _id: book._id,
        title: book.title,
        commentcount: book.comments ? book.comments.length : 0
        }))

      //json res format: [{"_id": bookid, "title": book_title, "commentcount": num_of_comments },...]
       res.json(booksWithcommentCount)          
    }catch(e){
      console.log('error fetching books', e)

      res.status(500).json({ error: 'failed to fetch books'})
    }

    })
  
    
    .post( async function (req, res){
      let title = req.body.title;

      //check for title
      if (!title) {
        return res.json('missing required field title')
      };

      try{
       //enters book into DB
      let bookInsert = await myDataBase.insertOne({title})
       
      //checks if book is inserted into DB   
      if(!bookInsert.acknowledged){
        return res.status(500).json({error: 'error inserting book into data base'});
      }

      //response will contain new book object including atleast _id and title
       return res.json({_id: bookInsert.insertedId, title: title})

         }catch(e){
          console.log(e, 'error inserting into DB')
         return  res.status(500).json({error: 'error inserting book'});
         };

    })
    
    .delete(async function(req, res){

      try{

        //deletes all entries from DB
        let deleteAll = await myDataBase.deleteMany({})

      //if successful response will be 'complete delete successful' 
        return res.json('complete delete successful');
      }catch(e){
        return res.status(500).json('error deleting all from db')
      }
      
    });



  app.route('/api/books/:id')
    .get( async function (req, res){
      let bookid =  new ObjectId(req.params.id);
     
      //checks if _id has been entered
      if (!bookid) {
      return  res.status(400).json('no book exist');
      }
     
      try{
        //checks Db for book
     let foundBook = await myDataBase.findOne({_id: bookid})
     
     //if _id of book not found 
     if (!foundBook) {
      return res.json('no book exists')
     }

      //json res format: {"_id": bookid, "title": book_title, "comments": [comment,comment,...]}
      return res.json({
        "_id": foundBook._id || bookid,
        "title": foundBook.title,
        "comments": foundBook.comments || []
      });
    }catch(e){
      console.log('database error', e)
      res.status(500).json('database error finding _id')
    }
    })
    
    .post(async function(req, res){
      let bookid = new ObjectId(req.params.id);
       console.log('bookid', bookid)

       //checks to see if _id is entered
      if(!bookid){
      res.json('missing required _id')
      };
          
      //declaring entered comment as a variable  
      let comment = req.body.comment;

      //checks to see if a comment has been added
       if(!comment) {
        console.log('no comment')
        return res.json('missing required field comment')
       }

     try{
       
      //finds the correct DB item and updates it.
      let addComment = await myDataBase.findOneAndUpdate(
       { _id: bookid },
       { $push: {comments: comment} },
       { returnDocument: 'after'}      
      )


      //checks if it updates DB if not... 
      if (!addComment){
        return res.json('no book exists')
      }

      //json res format same as .get
      return res.json({
        "_id": addComment._id,
        "title": addComment.title,
        "comments": addComment.comments || []
      });

    }catch(e){
       return res.status(500).json({e: 'error updating db'})
    }
    })
    
    .delete(async function(req, res){
      let bookid = new ObjectId(req.params.id);
       
      //check if an _id has been entered
      if (!bookid) {
        console.log('no book exist')
        return res.json('no book exists')
      }

      try{
        //should find the item in the database and delete it.
        let bookToDelete = await myDataBase.findOneAndDelete({_id: bookid})
        
        //check to see if it has been deleted if not... 
        if (!bookToDelete) {
          return res.json('no book exists')
        }
       //if successful response will be 'delete successful'
        return res.json('delete successful')
      }catch(e){
        return res.status(500).json('error deleting from database',)
      }
      
    });
  
};
