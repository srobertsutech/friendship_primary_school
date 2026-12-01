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
// Students come from the shared key "schoolStudents":
//   [id, firstName, lastName, dateOfBirth, email, gradeLevel, semester, status]
// Grades are stored under "schoolGrades" as:
//   { studentId: { subjectName: { assignment: n, test: n, exam: n } } }
// Note: validteach.js (loaded first) already declares currentUser and logoutButton().

var WEIGHTS = { assignment: 0.30, test: 0.30, exam: 0.40 };

// Returns the students registered by the admin
function getStudents() {
    return JSON.parse(localStorage.getItem("schoolStudents") || "[]");
}

function getGrades() {
    return JSON.parse(localStorage.getItem("schoolGrades") || "{}");
}

function showMessage(text) {
    document.getElementById("message").textContent = text;
}

function studentName(student) {
    return (student[1] + " " + student[2]).trim();
}

// ---------- Calculation ----------

function calcFinal(assignment, test, exam) {
    return assignment * WEIGHTS.assignment + test * WEIGHTS.test + exam * WEIGHTS.exam;
}

function letterGrade(score) {
    if (score >= 90) return "A";
    if (score >= 80) return "B";
    if (score >= 70) return "C";
    if (score >= 60) return "D";
    return "F";
}

function remark(score) {
    if (score >= 90) return "Excellent";
    if (score >= 80) return "Very Good";
    if (score >= 70) return "Good";
    if (score >= 60) return "Satisfactory";
    return "Needs Improvement";
}

function isValidMark(value) {
    return value !== "" && !isNaN(value) && Number(value) >= 0 && Number(value) <= 100;
}

// ---------- Grade entry table ----------

function makeInput(id, field, value) {
    var input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "100";
    input.id = field + "_" + id;
    input.value = value;
    input.oninput = function() { updateRow(id); };
    return input;
}

function loadGradeTable() {
    var subject = document.getElementById("subjectSelect").value;
    var body = document.getElementById("gradeBody");
    body.innerHTML = "";
    showMessage("");
    if (subject === "") return;

    var students = getStudents();
    var grades = getGrades();

    for (var i = 0; i < students.length; i++) {
        var s = students[i];
        var id = s[0];
        var saved = (grades[id] && grades[id][subject]) || {};

        var row = document.createElement("tr");

        var idCell = document.createElement("td");
        idCell.textContent = id;
        var nameCell = document.createElement("td");
        nameCell.textContent = studentName(s);
        row.appendChild(idCell);
        row.appendChild(nameCell);

        var fields = ["assignment", "test", "exam"];
        for (var f = 0; f < fields.length; f++) {
            var cell = document.createElement("td");
            var val = saved[fields[f]] !== undefined ? saved[fields[f]] : "";
            cell.appendChild(makeInput(id, fields[f], val));
            row.appendChild(cell);
        }

        var finalCell = document.createElement("td");
        finalCell.id = "final_" + id;
        var gradeCell = document.createElement("td");
        gradeCell.id = "letter_" + id;
        row.appendChild(finalCell);
        row.appendChild(gradeCell);
        body.appendChild(row);

        updateRow(id);
    }
}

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

function saveGrades() {
    var subject = document.getElementById("subjectSelect").value;
    if (subject === "") {
        showMessage("Please select a subject first.");
        return;
    }

    var students = getStudents();
    var grades = getGrades();
    var entries = [];

    for (var i = 0; i < students.length; i++) {
        var id = students[i][0];
        var a = document.getElementById("assignment_" + id).value;
        var t = document.getElementById("test_" + id).value;
        var e = document.getElementById("exam_" + id).value;

        // A completely blank row is skipped; a partial or invalid row is an error.
        if (a === "" && t === "" && e === "") continue;
        if (!isValidMark(a) || !isValidMark(t) || !isValidMark(e)) {
            showMessage("Marks for " + studentName(students[i]) + " must all be numbers from 0 to 100.");
            return;
        }
        entries.push({ id: id, a: Number(a), t: Number(t), e: Number(e) });
    }

    for (var k = 0; k < entries.length; k++) {
        var en = entries[k];
        if (!grades[en.id]) grades[en.id] = {};
        grades[en.id][subject] = { assignment: en.a, test: en.t, exam: en.e };
    }

    localStorage.setItem("schoolGrades", JSON.stringify(grades));
    showMessage("Grades saved for " + subject + " (" + entries.length + " student(s)).");
}

// ---------- Report cards ----------

function addLine(parent, tag, text) {
    var el = document.createElement(tag);
    el.textContent = text;
    parent.appendChild(el);
    return el;
}

function buildReportCard(student, studentGrades) {
    var card = document.createElement("div");
    card.className = "card";

    addLine(card, "h4", "Report Card: " + studentName(student));
    addLine(card, "p", "Student ID: " + student[0] +
        (student[5] ? " | Grade Level: " + student[5] : "") +
        (student[6] ? " | Semester: " + student[6] : ""));

    var subjects = Object.keys(studentGrades);
    if (subjects.length === 0) {
        addLine(card, "p", "No grades have been entered yet.");
        return card;
    }

    var table = document.createElement("table");
    var head = document.createElement("tr");
    var titles = ["Subject", "Assignment", "Test", "Exam", "Final %", "Grade", "Remark"];
    for (var h = 0; h < titles.length; h++) addLine(head, "th", titles[h]);
    table.appendChild(head);

    var sum = 0;
    for (var i = 0; i < subjects.length; i++) {
        var g = studentGrades[subjects[i]];
        var total = calcFinal(g.assignment, g.test, g.exam);
        sum += total;

        var row = document.createElement("tr");
        var values = [subjects[i], g.assignment, g.test, g.exam,
                      total.toFixed(1), letterGrade(total), remark(total)];
        for (var v = 0; v < values.length; v++) addLine(row, "td", values[v]);
        table.appendChild(row);
    }
    card.appendChild(table);

    var overall = sum / subjects.length;
    addLine(card, "p", "Overall Average: " + overall.toFixed(1) + "% (Grade " + letterGrade(overall) + ")");
    return card;
}

function generateReports() {
    var area = document.getElementById("reportArea");
    area.innerHTML = "";

    var students = getStudents();
    var grades = getGrades();

    for (var i = 0; i < students.length; i++) {
        var sg = grades[students[i][0]] || {};
        area.appendChild(buildReportCard(students[i], sg));
    }
    showMessage("Report cards generated for " + students.length + " student(s).");
}

// ---------- Startup ----------

if (currentUser && currentUser.fullname) {
    document.getElementById("teacherName").textContent = "Logged in as: " + currentUser.fullname;
}