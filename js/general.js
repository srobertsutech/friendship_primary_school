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

// General read-only page: universal search and filterable report.

var WEIGHTS = { assignment: 0.30, test: 0.30, exam: 0.40 };



// Get students id, firstName, lastName, dateOfBirth, email, gradeLevel, semester and status
function getStudents() {
    return JSON.parse(localStorage.getItem("schoolStudents") || "[]");
}

// Get student grade
function getGrades() {
    return JSON.parse(localStorage.getItem("schoolGrades") || "{}");
}

// Get financial record
function getFeeRecords() {
    return JSON.parse(localStorage.getItem("financialStudents") || "[]");
}
// Get payments
function getPayments() {
    return JSON.parse(localStorage.getItem("financialPayments") || "[]");
}


function fullName(student) {
    return (student[1] + " " + student[2]).trim();
}

function findFeeRecord(id) {
    return getFeeRecords().find(function (record) { return record.id === id; });
}

function totalPaid(id) {
    var total = 0;
    getPayments().forEach(function (payment) {
        if (payment.id === id) {
            total += payment.amount;
        }
    });
    return total;
}


function feeStatus(record) {
    var paid = totalPaid(record.id);
    if (record.fees - paid <= 0) return "Paid";
    if (paid > 0) return "Pending";
    return "Outstanding";
}

function letterGrade(score) {
    if (score >= 90) return "A";
    if (score >= 80) return "B";
    if (score >= 70) return "C";
    if (score >= 60) return "D";
    return "F";
}

function money(amount) {
    return "J$" + amount.toFixed(2);
}

// Making an element with text 
function makeElement(tag, text) {
    var element = document.createElement(tag);
    if (text !== undefined) {
        element.textContent = text;
    }
    return element;
}

// Building table
function makeTable(headings, rows) {
    var table = makeElement("table");
    table.className = "table";
    var headRow = makeElement("tr");
    headings.forEach(function (heading) {
        headRow.appendChild(makeElement("th", heading));
    });
    table.appendChild(headRow);
    rows.forEach(function (rowValues) {
        var row = makeElement("tr");
        rowValues.forEach(function (value) {
            row.appendChild(makeElement("td", value));
        });
        table.appendChild(row);
    });
    return table;
}



// Searches for the students that match the search box, grade filter and semester filter
function getMatchingStudents() {
    var search = document.getElementById("searchInput").value.toLowerCase().trim();
    var grade = document.getElementById("filterGrade").value;
    var semester = document.getElementById("filterSemester").value;

    return getStudents().filter(function (student) {
        var matchesSearch = search === "" ||
            student[0].toLowerCase().indexOf(search) !== -1 ||
            fullName(student).toLowerCase().indexOf(search) !== -1;
        var matchesGrade = grade === "" || student[5] === grade;
        var matchesSemester = semester === "" || student[6] === semester;
        return matchesSearch && matchesGrade && matchesSemester;
    });
}

function showResults() {
    var matches = getMatchingStudents();
    var area = document.getElementById("resultsArea");
    area.innerHTML = "";

    if (matches.length === 0) {
        area.appendChild(makeElement("p", "No students found."));
    } else {
        var rows = matches.map(function (student) {
            var record = findFeeRecord(student[0]);
            return [student[0], fullName(student), student[5], student[6],
                    student[7], record ? feeStatus(record) : "No fee record"];
        });
        var table = makeTable(["ID", "Name", "Grade", "Semester", "Status", "Fees"], rows);

// Each row gets a View button that opens the full read-only information
        var headRow = table.rows[0];
        headRow.appendChild(makeElement("th", "Details"));
        for (var i = 1; i < table.rows.length; i++) {
            var button = makeElement("button", "View");
            button.setAttribute("data-id", matches[i - 1][0]);
            button.addEventListener("click", function () {
                showDetails(this.getAttribute("data-id"));
            });
            var cell = makeElement("td");
            cell.appendChild(button);
            table.rows[i].appendChild(cell);
        }
        area.appendChild(table);
    }

    showSummary(matches);
}

function clearFilters() {
    document.getElementById("searchInput").value = "";
    document.getElementById("filterGrade").value = "";
    document.getElementById("filterSemester").value = "";
    document.getElementById("detailsArea").innerHTML = "";
    showResults();
}

// Report summary for the filtered students

function showSummary(matches) {
    var area = document.getElementById("summaryArea");
    area.innerHTML = "";

    var totalFees = 0;
    var totalCollected = 0;
    var active = 0;
    matches.forEach(function (student) {
        if (student[7] === "Active") active++;
        var record = findFeeRecord(student[0]);
        if (record) {
            totalFees += record.fees;
            totalCollected += totalPaid(record.id);
        }
    });

    area.appendChild(makeTable(
        ["Students Shown", "Active", "Total Fees", "Collected", "Outstanding"],
        [[matches.length, active, money(totalFees), money(totalCollected),
          money(totalFees - totalCollected)]]
    ));
}

// Full read only statement for one student

function showDetails(id) {
    var area = document.getElementById("detailsArea");
    area.innerHTML = "";

    var student = getStudents().find(function (s) { return s[0] === id; });
    if (!student) {
        area.appendChild(makeElement("p", "Student not found."));
        return;
    }

    area.appendChild(makeElement("h3", "Statement for " + fullName(student) + " (" + id + ")"));

    // Profile
    area.appendChild(makeElement("h4", "Profile"));
    area.appendChild(makeTable(
        ["Date of Birth", "Email", "Grade", "Semester", "Status"],
        [[student[3], student[4], student[5], student[6], student[7]]]
    ));

    // Grades
    area.appendChild(makeElement("h4", "Grades"));
    var studentGrades = getGrades()[id] || {};
    var subjects = Object.keys(studentGrades);
    if (subjects.length === 0) {
        area.appendChild(makeElement("p", "No grades recorded yet."));
    } else {
        var gradeRows = subjects.map(function (subject) {
            var g = studentGrades[subject];
            var total = g.assignment * WEIGHTS.assignment + g.test * WEIGHTS.test +
                        g.exam * WEIGHTS.exam;
            return [subject, g.assignment, g.test, g.exam, total.toFixed(1), letterGrade(total)];
        });
        area.appendChild(makeTable(
            ["Subject", "Assignment", "Test", "Exam", "Final %", "Grade"], gradeRows));
    }

    // Finance
    area.appendChild(makeElement("h4", "Financial Statement"));
    var record = findFeeRecord(id);
    if (!record) {
        area.appendChild(makeElement("p", "No fee record yet."));
        return;
    }
    var paid = totalPaid(id);
    area.appendChild(makeTable(
        ["Total Fees", "Amount Paid", "Balance", "Status"],
        [[money(record.fees), money(paid), money(record.fees - paid), feeStatus(record)]]
    ));

    var payments = getPayments().filter(function (payment) { return payment.id === id; });
    if (payments.length > 0) {
        area.appendChild(makeTable(
            ["Payment Amount", "Date"],
            payments.map(function (payment) { return [money(payment.amount), payment.date]; })
        ));
    }
}


document.getElementById("userName").textContent = "Logged in as: " + currentUser.fullname;
showResults();
