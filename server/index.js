//index.js is the server that receives requests and defines routes/which function handles which request
//takes requests from the front-end, reads/writes the database and reply back.
require('dotenv').config();
const bcrypt = require('bcryptjs'); //hashes passwords
const jwt = require('jsonwebtoken'); // create login tokens

const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URL);
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
  console.log('connected to mongo');
})

const User = require('./models/User.js');
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.get('/api/health', (req, res) => res.json({ ok: true }));

//POST sign up request to send data to server
app.post('/api/signup', async(req, res) => {
  //async allows us to use await inside function
  //async function can pause at each await until they get response from database
  try {
    const {username, password} = req.body;
    if (!username || !password){
      return res.status(400).json({message: 'Username and password are required!'});
    }
    if (password.length < 10) {
      return res.status(400).json({message: 'Password must be at least 10 characters.'})
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await new User(({username, passwordHash})).save();
    res.json({ ok: true })
  }
  catch(err) {
    if (err.code === 11000) { //duplicate key/username => MongoDB refuses to save=> error 11000
      return res.status(409).json({
        message: 'Username already taken'
      });
    }
    console.error(err);
    //runs when smth breaks (server had an error)
    res.status(500).json({
      message: 'Something went wrong'
    })
  }
})

//POST login request (browser sends username & pass and server gives back loginToken)
app.post('/api/login', async(req, res) => {
  try {
    const {username, password} = req.body;
    if (!username || !password){
      return res.status(400).json({message: 'Username and password are required!'});
    }
    const targetUser = await User.findOne({username});
    if (!targetUser) { //if no user
      return res.status(401).json({message: "Wrong username or password."})
    }
    const targetPassword = await bcrypt.compare(password, targetUser.passwordHash);
    if (!targetPassword) { //password is wrong
      return res.status(401).json({message: "Wrong username or password."});
    }
    //loginToken is basically a keycard 
    const loginToken = jwt.sign(
      {id: targetUser._id, username: targetUser.username},  //payload: info inside the token
      process.env.JWT_SECRET, //secret: signature from JWT_SECRET from .env
      {expiresIn: '7d'} //options: expiration date
    );
    res.json({loginToken, username: targetUser.username});
  }
  catch(err){
    console.error(err);
    res.status(500).json({
      message: 'Something went wrong'
    });
  }
})

//receives and checks token
app.get('/api/me', async(req, res) => {
  try {
    const credentials = req.headers.authorization;
    if (!credentials || !credentials.startsWith('Bearer ')) { //no header or header doesn't start with Bearer
      return res.status(401).json({message: "No token provided."});
    }
    
    const token= credentials.split(" ")[1];
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    if (!decodedToken) {
      return res.status(401).json({message: "Expired or invalid token."});
    }
    res.json({username: decodedToken.username});
  }
   catch(err){
    console.error(err);
    res.status(401).json({message: "Expired or invalid token."});
  }
})

app.use(express.static(path.join(__dirname, '../client/dist')));
app.use((req, res) =>
  res.sendFile(path.join(__dirname, '../client/dist/index.html'))
);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on ${PORT}`));
