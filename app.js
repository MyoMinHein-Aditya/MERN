const fs = require('fs')
const path = require('path')
const express = require('express')
const cookieparser = require('cookie-parser')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const { chabi } = require('./authConfig')
const postlogin = require('./controllers/postlogin')

// Data files are read on every request so changes written to disk are always visible.
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf-8'))
const writeJson = (file, data) => fs.writeFileSync(path.join(__dirname, file), JSON.stringify(data, null, 2), 'utf-8')
const nextId = (list, key) => list.reduce((max, item) => Math.max(max, item[key]), 0) + 1

// courses joined with their instructor from teammembers.json
function loadCourses() {
    const team = readJson('teammembers.json')
    return readJson('courses.json').map(course => ({
        ...course,
        instructor: team.find(member => member.id == course.instructor)
    }))
}

const server = express()

// middlewares

server.use(express.json({ limit: '100kb' }))
server.use(express.urlencoded({ extended: true }))
server.use(cookieparser())
server.set('view engine', 'ejs')

// attach the logged-in user (if the token is valid and the user still exists)
server.use((req, res, next) => {
    const token = req.cookies.jwttoken
    if (token === undefined) return next()
    try {
        const { useremail } = jwt.verify(token, chabi)
        const user = readJson('users.json').find(usr => usr.email == useremail)
        if (user) req.currentloggedinuser = user
        else res.clearCookie('jwttoken')
    } catch (err) {
        // invalid or expired token
        res.clearCookie('jwttoken')
    }
    next()
})

function requireLogin(req, res, next) {
    if (req.currentloggedinuser === undefined) return res.redirect('/login')
    next()
}

// user exist karta hai ki nhi
server.post('/login', postlogin)

server.get('/login', (req, res) => {
    res.render('login.ejs')
})

server.post('/register', (req, res) => {
    const { username, useremail, userpassword } = req.body
    if (!username || !useremail || !userpassword) {
        return res.status(400).send("bhaiya sahi se form fill karo")
    }

    const users = readJson('users.json')
    if (users.find(usr => usr.email == useremail)) {
        return res.send("tum pahle se registerd ho ")
    }

    users.push({
        id: nextId(users, 'id'),
        name: username,
        email: useremail,
        password: bcrypt.hashSync(userpassword, 10)
    })
    writeJson('users.json', users)

    res.send("hogya")
})

server.get('/register', (req, res) => {
    res.render('register.ejs')
})

server.get('/home', (req, res) => {
    res.render('home.ejs', { isloggedin: req.currentloggedinuser !== undefined, currentloggedinuser: req.currentloggedinuser })
})

server.get('/courses', (req, res) => {
    res.render('courses.ejs', {
        isloggedin: req.currentloggedinuser !== undefined,
        currentloggedinuser: req.currentloggedinuser,
        coursearray: loadCourses()
    })
})

server.post('/createorder', requireLogin, (req, res) => {
    const courseid = Number(req.body.courseid)
    if (!readJson('courses.json').find(course => course.courseid === courseid)) {
        return res.status(400).send("course nahi mila")
    }

    const orders = readJson('orders.json')
    orders.push({
        orderid: nextId(orders, 'orderid'),
        courseid: courseid,
        userid: req.currentloggedinuser.id
    })
    writeJson('orders.json', orders)

    res.send('user is enrolled in the course')
})

server.get('/getallcourses', (req, res) => {
    res.json(loadCourses())
})

server.get('/team', (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.json(readJson('teammembers.json'))
})

server.get('/profile', requireLogin, (req, res) => {
    const user = req.currentloggedinuser
    const courses = readJson('courses.json')
    const currentuserkeorders = readJson('orders.json')
        .filter(ord => ord.userid == user.id)
        .map(ord => ({ ...ord, course: courses.find(crs => crs.courseid == ord.courseid) }))
        .filter(ord => ord.course !== undefined)

    res.render('profile.ejs', { user, currentuserkeorders })
})

server.listen(5000, () => {
    console.log("mai sun rha hun .. ")
})
