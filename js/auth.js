/*
  CIT2011 Web Programming - Group Assignment
  School: Friendship Primary School, Fairfield Road, Spanish Town P.O., St. Catherine, Jamaica

  Group Members (Full Name | ID Number | Lab Day & Time):
1. Shanique Roberts        | 2102758 | Friday 7-9PM
2. Matthew-Earle Ellington | 2004981 | Friday 7-9PM
3. Britney Reid            | 2109186 | Friday 7-9PM
4. Aaron Samuels           | 2102043 | Friday 7-9PM
5. Jasmin Nelson           | 2303868 | Friday 7-9PM
*/

// Test accounts for testing the website without registering.
const TEST_USERS = [
    { fullname: "Admin", username: "admin", password: "Password", role: "admin" },
    { fullname: "Teacher", username: "teacher1", password: "Password", role: "teacher" },
    { fullname: "Viewer", username: "viewer",  password: "Password",  role: "general" }
];

// Users that registered on the register page
const loginData = JSON.parse(localStorage.getItem("loginData")) || [];

function registerUser(fullname, username, password, role) {

    const newUser = {
        fullname: fullname,
        username: username,
        password: password,
        role: role
    };

    loginData.push(newUser);
    localStorage.setItem("loginData", JSON.stringify(loginData));
}

function register() {
    const fullname = document.getElementById("fullname").value;
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const role     = document.getElementById("role").value;

    if (fullname.trim() === "" || username.trim() === "" || password.trim() === "" || role.trim() === "") {
        alert("Fields are Empty!!\nPlease fill ALL fields!!");
        return;
    }
	
    // Prevent username duplication
    const taken = TEST_USERS.concat(loginData).some(user => user.username === username);
    if (taken) {
        alert("That username is already taken.\nPlease choose another.");
        return;
    }
	
    registerUser(fullname, username, password, role);
    alert("Registered!\nPress Ok to close dialog.");

    window.open("../html/login.html", "_self");
}


function loginUser(username, password) {

    const storedUsers = JSON.parse(localStorage.getItem("loginData")) || [];

    // Check the test users and registered users
    const allUsers = TEST_USERS.concat(storedUsers);

    const match = allUsers.find(
        user => user.username === username && user.password === password
    );

    if (!match) {
        alert("Invalid username or password.\nPress Ok to close dialog.");
        return;
    }

    localStorage.setItem("currentUser", JSON.stringify({

        fullname: match.fullname,
        username: match.username,
        role: match.role,
        loggedIn: true
    }));

    alert("Welcome, " + match.fullname + "\nRole: " + match.role +
    "\nPress Ok to close dialog.");

    toRolePage();

}

function toRolePage(){

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (currentUser.role === "teacher") {
        window.location.href = "../html/teacher.html";
    } else if (currentUser.role === "admin") {
        window.location.href = "../html/admin.html";
    } else if (currentUser.role === "general") {
        window.location.href = "../html/general.html";
    }
}


function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    loginUser(username, password);
}

function loginpg() {
    window.open("../html/login.html", "_self")
}

function registerpg() {
    window.open("../html/register.html", "_self")
}

