 const express = require("express");
const fs = require("fs");
const path = require("path");
const methodOverride = require("method-override");

const app = express();
const PORT = 3000;

const DATA_FILE = path.join(__dirname, "MOCK_DATA.json");
const TRASH_FILE = path.join(__dirname, "trash.json");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));

app.use(express.static(path.join(__dirname, "public")));

function readUsers() {
    return JSON.parse(fs.readFileSync(DATA_FILE));
}

function writeUsers(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function readTrash() {
    if (!fs.existsSync(TRASH_FILE)) return [];
    return JSON.parse(fs.readFileSync(TRASH_FILE));
}

function writeTrash(data) {
    fs.writeFileSync(TRASH_FILE, JSON.stringify(data, null, 2));
}

/* HOME */
app.get("/", (req, res) => {
    const users = readUsers();
    res.render("index", { users });
});

/* CREATE PAGE */
app.get("/create", (req, res) => {
    res.render("create");
});

/* ADD USER */
app.post("/users", (req, res) => {

    const users = readUsers();

    const newId =
        users.length > 0
            ? Math.max(...users.map(u => Number(u.id))) + 1
            : 1;

    const newUser = {
        id: newId,
        first_name: req.body.first_name,
        last_name: req.body.last_name,
        email: req.body.email,
        job: req.body.job,
        gender: req.body.gender
    };

    users.push(newUser);

    writeUsers(users);

    res.redirect("/");
});

/* EDIT PAGE */
app.get("/edit/:id", (req, res) => {

    const users = readUsers();

    const user = users.find(u => u.id == req.params.id);

    res.render("edit", { user });

});

/* UPDATE */
app.put("/users/:id", (req, res) => {

    let users = readUsers();

    users = users.map(u => {

        if (u.id == req.params.id) {

            return {
                ...u,
                first_name: req.body.first_name,
                last_name: req.body.last_name,
                email: req.body.email,
                job: req.body.job,
                gender: req.body.gender
            };

        }

        return u;

    });

    writeUsers(users);

    res.redirect("/");

});

/* DELETE → MOVE TO TRASH */
app.delete("/users/:id", (req, res) => {

    let users = readUsers();
    let trash = readTrash();

    const user = users.find(u => u.id == req.params.id);

    trash.push(user);

    users = users.filter(u => u.id != req.params.id);

    writeUsers(users);
    writeTrash(trash);

    res.redirect("/");

});

/* TRASH PAGE */
app.get("/trash", (req, res) => {

    const trash = readTrash();

    res.render("trash", { trash });

});

/* RESTORE */
app.post("/restore/:id", (req, res) => {

    let users = readUsers();
    let trash = readTrash();

    const user = trash.find(u => u.id == req.params.id);

    users.push(user);

    trash = trash.filter(u => u.id != req.params.id);

    writeUsers(users);
    writeTrash(trash);

    res.redirect("/trash");

});

app.listen(PORT, () =>
    console.log("Server running http://localhost:3000")
);
app