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


var WEIGHTS = { assignment: 0.30, test: 0.30, exam: 0.40 };


// Get students id, firstName, lastName, dateOfBirth, email, gradeLevel, semester and status
function getStudents() {
    return JSON.parse(localStorage.getItem("schoolStudents") || "[]");
}
// Get student grade
function getGrades() {
    return JSON.parse(localStorage.getItem("schoolGrades") || "{}");
}
// Save all student grades
function saveAllGrades(grades) {
    localStorage.setItem("schoolGrades", JSON.stringify(grades));
}



function showMessage(text) {
    document.getElementById("message").textContent = text;
}
// Invalid marks if not a number from 0 to 100
function isValidMark(value) {
    return value !== "" && !isNaN(value) && Number(value) >= 0 && Number(value) <= 100;
}
// Calculate grades
function calcFinal(assignment, test, exam) {
    return assignment * WEIGHTS.assignment + test * WEIGHTS.test + exam * WEIGHTS.exam;
}
// Letter for each grades
function letterGrade(score) {
    if (score >= 90) return "A";
    if (score >= 80) return "B";
    if (score >= 70) return "C";
    if (score >= 60) return "D";
    return "F";
}

//Grade grid

function makeInput(id, field, value) {
    var input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "100";
    input.id = field + "_" + id;
    input.value = value;
    input.oninput = function () { updateRow(id); };
    return input;
}

function loadGrid() {
    var subject = document.getElementById("subjectSelect").value;
    var body = document.getElementById("gradeBody");
    body.innerHTML = "";
    showMessage("");
    if (subject === "") return;

    var students = getStudents().filter(function (student) {
        var search = document.getElementById("searchStudent").value.toLowerCase().trim();
        var name = (student[1] + " " + student[2]).toLowerCase();
        return search === "" || student[0].toLowerCase().indexOf(search) !== -1 ||
               name.indexOf(search) !== -1;
    });
    var grades = getGrades();

    if (students.length === 0) {
        showMessage("No students found. Register students on the admin page first.");
        return;
    }

    students.forEach(function (student) {
        var id = student[0];
        var saved = (grades[id] && grades[id][subject]) || {};
        var row = document.createElement("tr");

        var idCell = document.createElement("td");
        idCell.textContent = id;
        var nameCell = document.createElement("td");
        nameCell.textContent = (student[1] + " " + student[2]).trim();
        row.appendChild(idCell);
        row.appendChild(nameCell);

        ["assignment", "test", "exam"].forEach(function (field) {
            var cell = document.createElement("td");
            cell.appendChild(makeInput(id, field, saved[field] !== undefined ? saved[field] : ""));
            row.appendChild(cell);
        });

        var finalCell = document.createElement("td");
        finalCell.id = "final_" + id;
        var letterCell = document.createElement("td");
        letterCell.id = "letter_" + id;
        var clearCell = document.createElement("td");
        var clearButton = document.createElement("button");
        clearButton.type = "button";
        clearButton.textContent = "Clear";
        clearButton.onclick = function () { clearStudentGrade(id); };
        clearCell.appendChild(clearButton);

        row.appendChild(finalCell);
        row.appendChild(letterCell);
        row.appendChild(clearCell);
        document.getElementById("gradeBody").appendChild(row);
        updateRow(id);
    });
}

// Recalculates the final % and letter grade
function updateRow(id) {
    var a = document.getElementById("assignment_" + id).value;
    var t = document.getElementById("test_" + id).value;
    var e = document.getElementById("exam_" + id).value;
    var finalCell = document.getElementById("final_" + id);
    var letterCell = document.getElementById("letter_" + id);

    if (isValidMark(a) && isValidMark(t) && isValidMark(e)) {
        var total = calcFinal(Number(a), Number(t), Number(e));
        finalCell.textContent = total.toFixed(1);
        letterCell.textContent = letterGrade(total);
    } else {
        finalCell.textContent = "";
        letterCell.textContent = "";
    }
}

// Saves every row of the grid for the chosen subject
function saveGrid() {
    var subject = document.getElementById("subjectSelect").value;
    if (subject === "") {
        showMessage("Please select a subject first.");
        return;
    }

    var rows = document.getElementById("gradeBody").rows;
    var entries = [];
    for (var i = 0; i < rows.length; i++) {
        var id = rows[i].cells[0].textContent;
        var a = document.getElementById("assignment_" + id).value;
        var t = document.getElementById("test_" + id).value;
        var e = document.getElementById("exam_" + id).value;

        // Error if partial or invalid row
        if (a === "" && t === "" && e === "") continue;
        if (!isValidMark(a) || !isValidMark(t) || !isValidMark(e)) {
            showMessage("Marks for " + id + " must all be numbers from 0 to 100.");
            return;
        }
        entries.push({ id: id, a: Number(a), t: Number(t), e: Number(e) });
    }

    var grades = getGrades();
    entries.forEach(function (entry) {
        if (!grades[entry.id]) grades[entry.id] = {};
        grades[entry.id][subject] = { assignment: entry.a, test: entry.t, exam: entry.e };
    });
    saveAllGrades(grades);
    showMessage("Grades saved for " + subject + " (" + entries.length + " student(s)).");
}

// Removes one student's grade for the chosen subject
function clearStudentGrade(id) {
    var subject = document.getElementById("subjectSelect").value;
    if (!confirm("Clear " + subject + " grades for " + id + "?")) return;

    var grades = getGrades();
    if (grades[id]) {
        delete grades[id][subject];
        if (Object.keys(grades[id]).length === 0) delete grades[id];
    }
    saveAllGrades(grades);
    loadGrid();
    showMessage("Grades cleared for " + id + ".");
}
