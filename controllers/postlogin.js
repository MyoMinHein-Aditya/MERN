const fs = require('fs')
const path = require('path')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const { chabi } = require('../authConfig')

function postlogin(req, res) {
    // read on every request so newly registered users can log in without a restart
    const userarray = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'users.json'), 'utf-8'))
    const user = userarray.find(usr => usr.email == req.body.useremail)
    if (user != undefined) {
        const kyapasswordsahihai = bcrypt.compareSync(req.body.userpassword || '', user.password)
        if (kyapasswordsahihai) {
            const token = jwt.sign({ 'useremail': user.email }, chabi, { expiresIn: '1h' })
            res.cookie('jwttoken', token, { maxAge: 20000000, httpOnly: true })

            res.send("login sucrefull")
        } else {
            res.send("bhaiya sahi password dalo")
        }
    } else {
        res.send("bhai phale rgister karke aao")
    }
}

module.exports = postlogin
