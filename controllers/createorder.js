const fs = require('fs')

function createorder (req,res){
    let userid = 3
    let courseid = req.body.course_id
    let orders = fs.readFileSync('./orders.json','utf-8')
    let orderarray = JSON.parse(orders)
    orderarray.push({
        order_id: orderarray.length +1,
        user_id: userid,
        course_id: courseid
    })
    fs.writeFileSync('orders.json',JSON.stringify(orderarray) , 'utf-8')
    res.send("order hogya")
}

module.exports = createorder