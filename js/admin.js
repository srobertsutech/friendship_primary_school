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
// Shared student data format: [id, firstName, lastName, dateOfBirth, email, gradeLevel, semester, status]
// All pages must use the same localStorage key: schoolStudents.

var students = JSON.parse(localStorage.getItem("schoolStudents") || "[]");
var editingId = "";

function saveStudents() {
    localStorage.setItem("schoolStudents", JSON.stringify(students));
    // Other sections on this page can listen for this event.
    window.dispatchEvent(new Event("studentsUpdated"));
}

function showMessage(text) {
    document.getElementById("message").textContent = text;
}

function clearForm() {
    document.getElementById("studentForm").reset();
    document.getElementById("studentId").readOnly = false;
    document.getElementById("saveButton").textContent = "Register Student";
    editingId = "";
}

function findStudent(id) {
    for (var i = 0; i < students.length; i++) {
        if (students[i][0] === id) {
            return i;
        }
    }
    return -1;
}

function registerStudent() {
    var id = document.getElementById("studentId").value.trim();
    var firstName = document.getElementById("firstName").value.trim();
    var lastName = document.getElementById("lastName").value.trim();
    var dob = document.getElementById("dateOfBirth").value;
    var email = document.getElementById("email").value.trim();
    var grade = document.getElementById("gradeLevel").value;
    var semester = document.getElementById("semester").value;
    var status = document.getElementById("status").value;

    if (id === "" || firstName === "" || lastName === "" || dob === "" || email === "" || grade === "" || semester === "") {
        showMessage("Please complete all fields.");
        return;
    }
    if (dob > new Date().toISOString().slice(0, 10)) {
        showMessage("Date of birth cannot be in the future.");
        return;
    }
    if (editingId === "") {
        if (findStudent(id) !== -1) {
            showMessage("This Student ID already exists.");
            return;
        }
        students.push([id, firstName, lastName, dob, email, grade, semester, status]);
        showMessage("Student registered successfully.");
    } else {
        var index = findStudent(editingId);
        if (index === -1) {
            showMessage("Student record not found.");
            return;
        }
        students[index] = [id, firstName, lastName, dob, email, grade, semester, status];
        showMessage("Student updated successfully.");
    }
    saveStudents();
    clearForm();
    displayStudents();
}

function editStudent(id) {
    var index = findStudent(id);
    if (index === -1) return;
    var student = students[index];
    document.getElementById("studentId").value = student[0];
    document.getElementById("firstName").value = student[1];
    document.getElementById("lastName").value = student[2];
    document.getElementById("dateOfBirth").value = student[3];
    document.getElementById("email").value = student[4];
    document.getElementById("gradeLevel").value = student[5];
    document.getElementById("semester").value = student[6];
    document.getElementById("status").value = student[7];
    document.getElementById("studentId").readOnly = true;
    document.getElementById("saveButton").textContent = "Update Student";
    editingId = id;
    window.scrollTo(0, 0);
}

function deleteStudent(id) {
    if (!confirm("Delete student " + id + "?")) return;
    var index = findStudent(id);
    if (index !== -1) {
        students.splice(index, 1);
        saveStudents();
        if (editingId === id) clearForm();
        displayStudents();
        showMessage("Student deleted.");
    }
}

function displayStudents() {
    students = JSON.parse(localStorage.getItem("schoolStudents") || "[]");
    var table = document.getElementById("studentTable");
    var search = document.getElementById("searchStudent").value.toLowerCase().trim();
    var semester = document.getElementById("filterSemester").value;
    table.innerHTML = "";

    for (var i = 0; i < students.length; i++) {
        var student = students[i];
        var name = (student[1] + " " + student[2]).toLowerCase();
        var matchesSearch = student[0].toLowerCase().includes(search) || name.includes(search);
        var matchesSemester = semester === "" || student[6] === semester;
        if (matchesSearch && matchesSemester) {
            var row = document.createElement("tr");
            for (var j = 0; j < student.length; j++) {
                var cell = document.createElement("td");
                cell.textContent = student[j];
                row.appendChild(cell);
            }
            var actions = document.createElement("td");
            var editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = (function(id) { return function() { editStudent(id); }; })(student[0]);
            var deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = (function(id) { return function() { deleteStudent(id); }; })(student[0]);
            actions.appendChild(editButton);
            actions.appendChild(deleteButton);
            row.appendChild(actions);
            table.appendChild(row);
        }
    }
}

document.getElementById("studentForm").addEventListener("submit", function(event) {
    event.preventDefault();
    registerStudent();
});

// Refresh the table if another tab changes the shared student records.
window.addEventListener("storage", function(event) {
    if (event.key === "schoolStudents") displayStudents();
});

// For a multi-page site, each section reads schoolStudents from localStorage.
displayStudents();

function toFinance() {
    window.location.href = "../html/financial.html";
}