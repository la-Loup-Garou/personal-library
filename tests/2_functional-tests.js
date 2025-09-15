/*
*
*
*       FILL IN EACH FUNCTIONAL TEST BELOW COMPLETELY
*       -----[Keep the tests in the same order!]-----
*       
*/

const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');
const { ObjectId } = require('mongodb');
const req = require('express/lib/request');

chai.use(chaiHttp);

 let testId;
 let wrongId = new ObjectId('68c5030b9cd5ac93d3bc4444')

suite('Functional Tests', function() {
 
   
     // had to create a book outside of the tests to ensure the variable was available due to the timing of the differnet suites
  before(function(done) {
    chai.request(server)
    .post('/api/books')
    .send({title: 'Test Book'})
    .end(function(err, res) {
      testId = res.body._id;
      console.log(testId)
      done();
    });
  });

  /*
  * ----[EXAMPLE TEST]----
  * Each test should completely test the response of the API end-point including response status code!
  */
  test('#example Test GET /api/books', function(done){
     chai.request(server)
      .get('/api/books')
      .end(function(err, res){
        assert.equal(res.status, 200);
        assert.isArray(res.body, 'response should be an array');
        assert.property(res.body[0], 'commentcount', 'Books in array should contain commentcount');
        assert.property(res.body[0], 'title', 'Books in array should contain title');
        assert.property(res.body[0], '_id', 'Books in array should contain _id');
        done();
      });
  });
  /*
  * ----[END of EXAMPLE TEST]----
  */

  suite('Routing tests', function() {
  

    suite('POST /api/books with title => create book object/expect book object', function() {
    
      test('Test POST /api/books with title', function(done) {
        chai.request(server)
        .post('/api/books')
        .send({title: 'booktitle'})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.title, 'booktitle');
       done();
        })
        
      });
      
      test('Test POST /api/books with no title given', function(done) {
       chai.request(server)
       .post('/api/books')
       .send({title: ''})
       .end(function(err, res) {
        assert.equal(res.status, 200)
        assert.equal(res.body, 'missing required field title')
        done();
      })
      });
      
    });


    suite('GET /api/books => array of books', function(){
      
      test('Test GET /api/books',  function(done){
       chai.request(server)
       .get('/api/books')
       .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body, 'response should be an array');
        assert.property(res.body[0], 'commentcount', 'Books in array should contain commentcount');
        assert.property(res.body[0], 'title', 'Books in array should contain title');
        assert.property(res.body[0], '_id', 'Books in array should contain _id');
        done();
       })
      });        
    });


    suite('GET /api/books/[id] => book object with [id]', function(){
      
      test('Test GET /api/books/[id] with id not in db',  function(done){
       chai.request(server)
       .get(`/api/books/${wrongId}`)
       .end(function(err, res) {
        assert.equal(res.status, 200)
        assert.equal(res.body, 'no book exists')
        done();
      })
      });
      
   
      test('Test GET /api/books/[id] with valid id in db',  function(done){
           console.log( 'testID', testId)
        chai.request(server)
       .get(`/api/books/${testId}`)
       .end(function(err, res) {
        console.log('res.body._id', res.body._id);
        assert.equal(res.status, 200);
        assert.equal(res.body._id, testId);
          done(); 
      })
      });
    
    });
  

    suite('POST /api/books/[id] => add comment/expect book object with id', function(){
      
      test('Test POST /api/books/[id] with comment', function(done){
       chai.request(server)
       .post(`/api/books/${testId}`)
       .send({comment: 'this is me adding a comment'})
       .end(function(err, res) {
        assert.equal(res.status, 200)
        assert.equal(res.body._id, testId)
      done(); 
      })
        
      });

      test('Test POST /api/books/[id] without comment field', function(done){
          chai.request(server)
       .post(`/api/books/${testId}`)
       .send({comment: ''})
       .end(function(err, res) {
        assert.equal(res.status, 200)
        assert.equal(res.body, "missing required field comment")
      done(); 
      })
      });

      test('Test POST /api/books/[id] with comment, id not in db', function(done){
           chai.request(server)
       .post(`/api/books/${wrongId}`)
       .send({comment: 'this should not add anything to anything'})
       .end(function(err, res) {
        assert.equal(res.status, 200)
        assert.equal(res.body, "no book exists")
      done(); 
      })
      });
      
    });

    suite('DELETE /api/books/[id] => delete book object id', function() {

      test('Test DELETE /api/books/[id] with valid id in db', function(done){
        chai.request(server)
        .delete(`/api/books/${testId}`)
        .end(function(err, res) {
          assert.equal(res.status, 200)
          assert.equal(res.body, 'delete successful')
         done();
        })
        
      });

      test('Test DELETE /api/books/[id] with  id not in db', function(done){
        chai.request(server)
        .delete(`/api/books/${wrongId}`)
        .end(function(err, res) {
          assert.equal(res.status, 200)
          assert.equal(res.body, 'no book exists')
         done();
        })
        
      });
      });

    });

  });


