const http = require('http')
const fs = require('fs')

// const coursepage = fs.readFileSync('courses.html','utf-8')
const coursesdata = fs.readFileSync('courses.json', 'utf-8')
const team = fs.readFileSync('teammembers.json', 'utf-8')

const users = fs.readFileSync('users.json', 'utf-8')
// const loginpage = fs.readFileSync('login.html','utf-8')
const orders = fs.readFileSync('orders.json', 'utf-8')
const cookieparser = require('cookie-parser')
const express = require('express')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const chabi = "Aditya@123"
// const    profilepage = fs.readFileSync('profile.html','utf-8')
const postlogin = require('./controllers/postlogin')

const server = express();

// middlewares

server.use(express.json({ limit: '100kb' }));
server.use(express.urlencoded({ extended: true }));
server.use(cookieparser())
server.set('view engine', 'ejs')

server.use((req, res, next) => {
    if (req.cookies.jwttoken != undefined) {
        let userdetails = jwt.verify(req.cookies.jwttoken, chabi)
        let user = JSON.parse(users).find(usr => usr.email == userdetails.useremail)
        if (user != undefined) {
            req.currentloggedinuser = user
            next();
        }
    } else {
        next();
    }
})

// user exist karta hai ki nhi 
server.post('/login', postlogin)


server.get('/login', (req, res) => {
    res.render('login.ejs')
})

server.post('/register', (req, res) => {
    console.log(req.body)
    let userarray = JSON.parse(users)

    let user = userarray.find(usr => usr.email == req.body.useremail)
    if (user != undefined) {
        res.send("tum pahle se registerd ho ")
    } else {

        // hash 
        let hash = bcrypt.hashSync(req.body.userpassword, 6)
        console.log(hash)
        userarray.push({
            id: userarray.length + 1,
            name: req.body.username,
            email: req.body.useremail,
            password: hash
        })

        fs.writeFileSync('users.json', JSON.stringify(userarray), 'utf-8')

        res.send("hogya")
    }

})

server.get('/register', (req, res) => {
    res.render('register.ejs')
})

server.get('/home', (req, res) => {
    if (req.currentloggedinuser != undefined) {
        res.render('home.ejs', { isloggedin: true, currentloggedinuser: req.currentloggedinuser })

    } else {
        res.render('home.ejs', { isloggedin: false })
    }

})

server.get('/courses', (req, res) => {
    if (req.currentloggedinuser != undefined) {
        res.render('courses.ejs', { isloggedin: true, currentloggedinuser: req.currentloggedinuser })
    } else {
        res.render('courses.ejs', { isloggedin: false })
    }
    let coursearray = JSON.parse(coursesdata)
    let teamarray = JSON.parse(team)
    coursearray.forEach((course) => {
        let instructor = teamarray.find(member => member.id == course.instructor)
        course.instructor = instructor
    });
    res.render('courses.ejs', {
        coursearray: coursearray
    })
})

server.post('/createorder', (req, res) => {
    //user
    let courseid = req.body.courseid

    let newordsersarray = JSON.parse(orders)
    newordsersarray.push({
        orderid: newordsersarray + 1,
        courseid: courseid,
        userid: req.currentloggedinuser.id
    })
    fs.writeFileSync('orders.json', JSON.stringify(newordsersarray), 'utf-8')
    res.send('user is enrolled in the course')
})

server.get('/getallcourses', (req, res) => {
    let coursearray = JSON.parse(coursesdata)
    let teamarray = JSON.parse(team)
    coursearray.forEach((course) => {
        let instructor = teamarray.find(member => member.id == course.instructor)
        course.instructor = instructor
    });

    res.send(JSON.stringify(coursearray))
})

server.get('/team', (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.json(JSON.parse(team));
});

// const server = http.createServer((req,res)=>{
//     console.log(req.url)
//     if(req.url =="/home"){
//     res.end(homepage)

//     }else if(req.url == '/courses'){
//         res.end(coursepage)
//     }else if(req.url == '/getallcourses'){

// let coursearray = JSON.parse(coursesdata)
// let teamarray = JSON.parse(team)
//     coursearray.forEach((course) => {
//         let instructor = teamarray.find(member=>member.id == course.instructor)
//         course.instructor = instructor
//     });
//         res.end(JSON.stringify(coursearray))
//     }
// })


server.post('/createorder', (req, res) => {
    // user 
    console.log(req.currentloggedinuser)

    let courseid = req.body.courseid

    let newordsersarray = JSON.parse(orders)
    newordsersarray.push({
        orderid: newordsersarray + 1,
        courseid: courseid,
        userid: req.currentloggedinuser.id
    })
    fs.writeFileSync('orders.json', JSON.stringify(newordsersarray), 'utf-8')



    res.send('user is enrolled in the course')
})

server.get('/profile', (req, res) => {
    let wopuraobj = jwt.verify(req.cookies.jwttoken, chabi)
    let user = JSON.parse(users).find(usr => usr.email == wopuraobj.useremail)
    let currentuserkeorders = JSON.parse(orders).filter(ord => ord.userid == user.id)
    console.log(currentuserkeorders)
    currentuserkeorders.forEach((order) => {
        let currentcourse = JSON.parse(coursesdata).find(crs => crs.id == order.courseid)
        order.course = currentcourse
    });
    console.log(currentuserkeorders)

    res.render('profile.ejs', { user, currentuserkeorders })
})



server.listen(5000, () => {
    console.log("mai sun rha hun .. ")
})