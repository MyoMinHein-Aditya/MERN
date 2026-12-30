const fs = require('fs');
const bcrypt = require('bcrypt');

function postregister(req, res) {
    const { username, useremail, userpassword } = req.body;
    if (!username || !useremail || !userpassword) {
        return res.status(400).send("bhaiya sahi se form fill karo");
    }
    const usersData = fs.readFileSync('users.json', 'utf-8');
    let userarray = JSON.parse(usersData);
    let existingUser = userarray.find(usr => usr.email === useremail);
    if (existingUser) {
        return res.status(409).send("tum pahle se registerd ho");
    }

    let hash = bcrypt.hashSync(userpassword, 10);
    userarray.push({
        id: userarray.length + 1,
        name: username,
        email: useremail,
        password: hash
    });

    fs.writeFileSync('users.json', JSON.stringify(userarray, null, 2), 'utf-8');
    return res.status(201).send("hogya");
}

module.exports = postregister;
