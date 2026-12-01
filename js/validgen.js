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
const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser || !currentUser.loggedIn) {
    window.location.href = "../html/login.html";
} else if (currentUser.role !== "general") {
    if (currentUser.role === "admin") {
        window.location.href = "../html/admin.html";
    } else if (currentUser.role === "teacher") {
        window.location.href = "../html/teacher.html";
    }
}

function logoutButton() {
    localStorage.removeItem("currentUser");
    window.location.href = "../html/login.html";
}
