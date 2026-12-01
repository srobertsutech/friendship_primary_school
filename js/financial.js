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
// Web Programming Group Assignment
// JAVASCRIPT for Friendship Primary School's Financial Records


// LOADS SAVED STUDENT INFO FROM LOCAL STORAGE
var students = JSON.parse(localStorage.getItem("financialStudents")) || [];
var payments = JSON.parse(localStorage.getItem("financialPayments")) || [];

// TO SAVE STUDENTS INFO IN THE BROWSER
function saveStudents() { localStorage.setItem("financialStudents", JSON.stringify(students)); }

// TO SAVE PAYMENT TRANSACTIONS IN BROWSER
function savePayments() { localStorage.setItem("financialPayments", JSON.stringify(payments)); }



// TO CALCULATE TOTAL AMOUNT PAID BY A STUDENT
function getPaid(id) { var total = 0; for (var payment of payments) {
if (payment.id === id) { total += payment.amount; } } return total; }

// TO CALCULATE THE STUDENTS BALANCE
function getBalance(student) { return student.fees - getPaid(student.id); }

// DETERMINES THE STUDENTS PAYMENT STATUS
function getStatus(student) {
if (getBalance(student) === 0) { return "Paid"; }
if (getPaid(student.id) > 0) { return "Pending"; } return "Outstanding"; }



// TO ADD A NEW STUDENT RECORD
document.getElementById("studentForm").addEventListener("submit", function(event) { event.preventDefault();
var id = document.getElementById("studentId").value.trim();
var fees = Number(document.getElementById("studentFees").value);

// TO LOOK UP THE STUDENT REGISTERED BY ADMIN
var school = JSON.parse(localStorage.getItem("schoolStudents") || "[]");
var found = school.find(function (s) { return s[0] === id; });
if (!found) {
    alert("Student ID not found. Register the student in Admin first.");
    return;
}
var name  = found[1] + " " + found[2];
var grade = found[5];

// TO VERIFY THAT THE STUDENT IS NOT ALREADY REGISTERED
if (students.some(student => student.id === id)) { alert("This student ID already exists."); return; }

// TO VERIFY THAT THE FEES ARE VALID
if (fees <= 0) { alert("Enter a valid fee amount."); return; }

// TO STORE THE NEW STUDENTS INFO
students.push({id: id, name: name, grade: grade, fees: fees}); saveStudents(); alert("Student added successfully!"); this.reset(); showRecords(); });



// TO RECORD A STUDENTS PAYMENT
document.getElementById("paymentForm").addEventListener("submit", function(event) { event.preventDefault();
var id = document.getElementById("paymentId").value.trim();
var amount = Number(document.getElementById("paymentAmount").value);

// TO LOCATE THE STUDENT VIA THEIR ID NUMBER
var student = students.find(student => student.id === id);

// TO VERIFY THE STUDENT EXISTS
if (!student) { alert("Student not found."); return; }

// TO VERIFY THE PAYMENT DOESNT EXCEED BALANCE
if (amount <= 0 || amount > getBalance(student)) { alert("Enter a valid payment amount."); return; }

// TO SAVE PAYMENT INFO
payments.push({id: id, amount: amount, date: new Date().toLocaleDateString()}); savePayments(); alert("Payment saved successfully!"); this.reset(); showRecords(); });

// TO DISPLAY STUDENT FINANCIAL RECORDS
function showRecords() {
var table = document.getElementById("studentTable");
var search = document.getElementById("search").value.toLowerCase(); table.innerHTML = "";



// TO DISPLAY STUDENTS MATCHING THE ID, NAME OR GRADE SEARCH
for (var student of students) {
if (student.id.toLowerCase().includes(search) || student.name.toLowerCase().includes(search) || student.grade.toLowerCase().includes(search)) {

table.innerHTML += "<tr>" +
"<td>" + student.id + "</td>" +
"<td>" + student.name + "</td>" +
"<td>" + student.grade + "</td>" +
"<td>J$" + student.fees.toFixed(2) + "</td>" +
"<td>J$" + getPaid(student.id).toFixed(2) + "</td>" +
"<td>J$" + getBalance(student).toFixed(2) + "</td>" +
"<td>" + getStatus(student) + "</td>" +
"<td><button onclick=\"printReport('" + student.id + "')\">Print</button> " +
"<button onclick=\"deleteStudent('" + student.id + "')\">Delete</button></td>" +
"</tr>"; } }

// TO UPDATE THE FINANCIAL SUMMARY
showSummary();
showTransactions(); }



// TO DELETE AN INDIVIDUAL STUDENT RECORD
function deleteStudent(id) {

// TO CONFIRM BEFORE DELETING THE RECORD
if (confirm("Are you sure you want to delete this student and their payment records?")) {

// TO REMOVE THE SELECTED STUDENT
students = students.filter(student => student.id !== id);

// TO REMOVE THE STUDENTS PAYMENT TRANSACTIONS
payments = payments.filter(payment => payment.id !== id);

// TO SAVE THE UPDATED RECORDS
saveStudents();
savePayments();

// TO REFRESH THE FINANCIAL TABLES
showRecords(); alert("Student record deleted successfully!"); } }



// TO DISPLAY THE FINANCIAL TOTALS
function showSummary() {
var collected = 0;
var outstanding = 0;
for (var student of students) { collected += getPaid(student.id); outstanding += getBalance(student); }
document.getElementById("totalStudents").textContent = students.length;
document.getElementById("totalCollected").textContent = collected.toFixed(2);
document.getElementById("totalOutstanding").textContent = outstanding.toFixed(2); }

// TO DISPLAY ALL FINANCIAL TRANSACTIONS
function showTransactions() {
var table = document.getElementById("transactionTable"); table.innerHTML = "";
for (var payment of payments) {
table.innerHTML += "<tr>" +
"<td>" + payment.id + "</td>" +
"<td>J$" + payment.amount.toFixed(2) + "</td>" +
"<td>" + payment.date + "</td>" +
"</tr>"; } }



// TO CLEAR THE SEARCH AND SHOW ALL STUDENT INFO
function clearSearch() { document.getElementById("search").value = ""; showRecords(); }



// TO PRINT A STUDENTS FINANCIAL REPORT
function printReport(id) {
var student = students.find(student => student.id === id);
if (!student) { alert("Student not found."); return; }
var report = window.open("", "_blank");

// VERIFIES IF THE BROWSER ALLOWED THE NEW WINDOW
if (!report) { alert("Please allow pop-ups to print the report."); return; }

// GENERATES STUDENT FINANCIAL REPORT
report.document.write("<h1>Friendship Primary School</h1>");
report.document.write("<h2>Student Financial Report</h2>");
report.document.write("<p>Student ID: " + student.id + "</p>");
report.document.write("<p>Name: " + student.name + "</p>");
report.document.write("<p>Grade: " + student.grade + "</p>");
report.document.write("<p>Total Fees: J$" + student.fees.toFixed(2) + "</p>");
report.document.write("<p>Amount Paid: J$" + getPaid(id).toFixed(2) + "</p>");
report.document.write("<p>Balance: J$" + getBalance(student).toFixed(2) + "</p>");
report.document.write("<p>Status: " + getStatus(student) + "</p>");

// TO DISPLAY THE STUDENTS PAYMENT TRANSACTIONS
report.document.write("<h3>Payment History</h3>");
report.document.write("<table border='1'>");
report.document.write("<tr><th>Amount Paid</th><th>Payment Date</th></tr>");

// TO FIND EACH PAYMENT MADE BY THIS STUDENT
var studentPayments = payments.filter(payment => payment.id === id);

// TO DISPLAY EACH PAYMENT AND ITS DATE
if (studentPayments.length > 0) { for (var payment of studentPayments) {
report.document.write("<tr>");
report.document.write("<td>J$" + payment.amount.toFixed(2) + "</td>");
report.document.write("<td>" + payment.date + "</td>");
report.document.write("</tr>"); } } else {
report.document.write("<tr><td colspan='2'>No payments recorded.</td></tr>"); }
report.document.write("</table>");

// SHOWS THE BROWSER'S PRINT OPTIONS
report.document.write("<br><button onclick='window.print()'>Print Report</button>");
report.document.close(); }



// SHOWS ALL SAVED RECORDS WHEN PAGE OPENS
showRecords();