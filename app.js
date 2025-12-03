const express = require('express');
const app = express();
const http = require("http");
const path = require("path");
const PORT = 3000;

const socketio = require("socket.io");
const server = http.createServer(app);
const io = socketio(server);

app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));

io.on("connection", function(socket){
    
    // Listen for location updates
    socket.on("send-location", function(data){
        // Fixed spelling: "receive" instead of "recive"
        io.emit("receive-location", { id: socket.id, ...data });
    });

    // Handle disconnection
    socket.on("disconnect", function(){
        io.emit("user-disconnected", socket.id);
    });
});

app.get("/", (req, res)=>{
    res.render("index");
});

server.listen(PORT, ()=>{
    console.log(`listening on port ${PORT}`);
});