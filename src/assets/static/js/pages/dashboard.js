
document.addEventListener("DOMContentLoaded", function () {
    // Attendance Chart
    const attendanceOptions = {
        series: [
            {
                name: "Present",
                data: [92, 95, 91, 96, 94, 97, 93, 95, 98, 96, 94, 97],
            },
            {
                name: "Absent",
                data: [8, 5, 9, 4, 6, 3, 7, 5, 2, 4, 6, 3],
            },
        ],
        chart: {
            type: "area",
            height: 300,
            toolbar: { show: false },
        },
        colors: ["#435ebe", "#ff7976"],
        dataLabels: { enabled: false },
        stroke: { curve: "smooth", width: 2 },
        fill: {
            type: "gradient",
            gradient: {
                opacityFrom: 0.25,
                opacityTo: 0.05,
            },
        },
        xaxis: {
            categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        },
        yaxis: {
            min: 0,
            max: 100,
            labels: {
                formatter: function (value) {
                    return value + "%";
                },
            },
        },
        legend: {
            position: "top",
            horizontalAlign: "right",
        },
        tooltip: {
            y: {
                formatter: function (value) {
                    return value + "%";
                },
            },
        },
    };

    const attendanceElement = document.querySelector("#chart-attendance");
    if (attendanceElement && window.ApexCharts) {
        new ApexCharts(attendanceElement, attendanceOptions).render();
    }

    // Department Distribution Chart
    const departmentOptions = {
        series: [85, 42, 36, 48, 37],
        chart: {
            type: "donut",
            height: 300,
        },
        labels: ["Engineering", "HR", "Finance", "Marketing", "Operations"],
        colors: ["#435ebe", "#55c6e8", "#ff7976", "#ffc107", "#57caeb"],
        legend: {
            position: "bottom",
        },
        dataLabels: {
            enabled: true,
        },
        responsive: [
            {
                breakpoint: 480,
                options: {
                    chart: { height: 280 },
                    legend: { position: "bottom" },
                },
            },
        ],
    };

    const departmentElement = document.querySelector("#chart-departments");
    if (departmentElement && window.ApexCharts) {
        new ApexCharts(departmentElement, departmentOptions).render();
    }

    // Employee Directory: Search and Filters
    const tableBody = document.getElementById("employeeTableBody");
    const searchInput = document.getElementById("employeeSearch");
    const departmentFilter = document.getElementById("departmentFilter");
    const statusFilter = document.getElementById("statusFilter");
    const employeeCount = document.getElementById("employeeCount");

    function updateEmployeeDirectory() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        const selectedDepartment = departmentFilter.value.toLowerCase();
        const selectedStatus = statusFilter.value.toLowerCase();

        let visibleCount = 0;

        Array.from(tableBody.rows).forEach(function (row) {
            const rowText = row.textContent.toLowerCase();
            const department = row.cells[2].textContent.trim().toLowerCase();
            const status = row.cells[4].textContent.trim().toLowerCase();

            const matchesSearch = rowText.includes(searchTerm);
            const matchesDepartment =
                !selectedDepartment || department === selectedDepartment;
            const matchesStatus =
                !selectedStatus || status === selectedStatus;

            const isVisible =
                matchesSearch && matchesDepartment && matchesStatus;

            row.style.display = isVisible ? "" : "none";

            if (isVisible) visibleCount++;
        });

        employeeCount.textContent =
            "Showing " + visibleCount + " of " + tableBody.rows.length + " employees";
    }

    searchInput.addEventListener("input", updateEmployeeDirectory);
    departmentFilter.addEventListener("change", updateEmployeeDirectory);
    statusFilter.addEventListener("change", updateEmployeeDirectory);

    document.getElementById("resetFilters").addEventListener("click", function () {
        searchInput.value = "";
        departmentFilter.value = "";
        statusFilter.value = "";
        updateEmployeeDirectory();
    });


    // Employee Table Sorting
    const tableHeaders = document.querySelectorAll("#employeeTable thead th");
    const sortDirections = {};

    tableHeaders.forEach(function (header, columnIndex) {
        header.style.cursor = "pointer";
        header.title = "Click to sort";

        header.addEventListener("click", function () {
            const direction = sortDirections[columnIndex] === "asc" ? "desc" : "asc";
            sortDirections[columnIndex] = direction;

            const rows = Array.from(tableBody.rows);

            rows.sort(function (a, b) {
                let valueA;
                let valueB;

                if (columnIndex === 0) {
                    valueA = a.cells[0].querySelector("h6").textContent.trim();
                    valueB = b.cells[0].querySelector("h6").textContent.trim();
                } else {
                    valueA = a.cells[columnIndex].textContent.trim();
                    valueB = b.cells[columnIndex].textContent.trim();
                }

                const comparison = valueA.localeCompare(valueB, undefined, {
                    numeric: true,
                    sensitivity: "base"
                });

                return direction === "asc" ? comparison : -comparison;
            });

            rows.forEach(function (row) {
                tableBody.appendChild(row);
            });

            updateEmployeeDirectory();
        });
    });

    // Update overview cards using the employee rows
    function updateStatistics() {
        const rows = Array.from(tableBody.rows);
        let active = 0;
        let onLeave = 0;

        rows.forEach(function (row) {
            const status = row.cells[4].textContent.trim();

            if (status === "Active") active++;
            if (status === "On Leave") onLeave++;
        });

        document.getElementById("totalEmployees").textContent = rows.length;
        document.getElementById("activeEmployees").textContent = active;
        document.getElementById("leaveEmployees").textContent = onLeave;
    }

// Load employees from JSON file
async function loadEmployees() {
    try {
        const response = await fetch("/assets/static/data/employees.json");

        if (!response.ok) {
            throw new Error("Could not load employee data");
        }

        const employees = await response.json();

        tableBody.innerHTML = "";

        employees.forEach(function (employee) {
            const row = document.createElement("tr");

            const employeeCell = document.createElement("td");
            const wrapper = document.createElement("div");
            wrapper.className = "d-flex align-items-center";

            const initials = employee.name
                .split(/\s+/)
                .map(part => part.charAt(0))
                .join("")
                .substring(0, 2)
                .toUpperCase();

            const avatar = document.createElement("div");
            avatar.className = "avatar avatar-md bg-primary text-white d-flex align-items-center justify-content-center";
            avatar.textContent = initials;

            const details = document.createElement("div");
            details.className = "ms-3";

            const name = document.createElement("h6");
            name.className = "mb-0";
            name.textContent = employee.name;

            const email = document.createElement("small");
            email.className = "text-muted";
            email.textContent = employee.email;

            details.append(name, email);
            wrapper.append(avatar, details);
            employeeCell.append(wrapper);

            const id = document.createElement("td");
            id.textContent = employee.id;

            const department = document.createElement("td");
            department.textContent = employee.department;

            const designation = document.createElement("td");
            designation.textContent = employee.designation;

            const statusCell = document.createElement("td");
            const badge = document.createElement("span");

            const badgeClasses = {
                "Active": "bg-light-success",
                "On Leave": "bg-light-danger",
                "Inactive": "bg-light-secondary"
            };

            badge.className = "badge " + (badgeClasses[employee.status] || "bg-light-secondary");
            badge.textContent = employee.status;

            statusCell.append(badge);

            row.append(employeeCell, id, department, designation, statusCell);
            tableBody.append(row);
        });

        updateEmployeeDirectory();
        updateStatistics();

    } catch (error) {
        console.error("Employee JSON loading error:", error);
        alert("Employee data load nahi hua. JSON file ka path check karo.");
    }
}

    // Add Employee Form

    const addEmployeeForm = document.getElementById("addEmployeeForm");

    addEmployeeForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("employeeName").value.trim();
        const email = document.getElementById("employeeEmail").value.trim();
        const id = document.getElementById("employeeId").value.trim();
        const department = document.getElementById("employeeDepartment").value;
        const designation = document.getElementById("employeeDesignation").value.trim();
        const status = document.getElementById("employeeStatus").value;

        if (!name || !email || !id || !department || !designation) {
            alert("Please fill in all employee details.");
            return;
        }

        const duplicateId = Array.from(tableBody.rows).some(function (row) {
            return row.cells[1].textContent.trim().toLowerCase() === id.toLowerCase();
        });

        if (duplicateId) {
            alert("This Employee ID already exists. Please use a different ID.");
            return;
        }

        const initials = name
            .split(/\s+/)
            .map(function (part) {
                return part.charAt(0);
            })
            .join("")
            .substring(0, 2)
            .toUpperCase();

        const badgeClass = {
            "Active": "bg-light-success",
            "On Leave": "bg-light-danger",
            "Inactive": "bg-light-secondary",
        }[status] || "bg-light-secondary";

        const row = document.createElement("tr");

        const employeeCell = document.createElement("td");
        const employeeWrapper = document.createElement("div");
        employeeWrapper.className = "d-flex align-items-center";

        const avatar = document.createElement("div");
        avatar.className = "avatar avatar-md bg-primary text-white d-flex align-items-center justify-content-center";
        avatar.textContent = initials;

        const details = document.createElement("div");
        details.className = "ms-3";

        const employeeName = document.createElement("h6");
        employeeName.className = "mb-0";
        employeeName.textContent = name;

        const employeeEmail = document.createElement("small");
        employeeEmail.className = "text-muted";
        employeeEmail.textContent = email;

        details.append(employeeName, employeeEmail);
        employeeWrapper.append(avatar, details);
        employeeCell.append(employeeWrapper);

        const idCell = document.createElement("td");
        idCell.textContent = id;

        const departmentCell = document.createElement("td");
        departmentCell.textContent = department;

        const designationCell = document.createElement("td");
        designationCell.textContent = designation;

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");
        statusBadge.className = "badge " + badgeClass;
        statusBadge.textContent = status;
        statusCell.append(statusBadge);

        row.append(
            employeeCell,
            idCell,
            departmentCell,
            designationCell,
            statusCell
        );

        tableBody.prepend(row);

        addEmployeeForm.reset();

        const modalElement = document.getElementById("addEmployeeModal");
        const modalInstance = window.bootstrap
            ? window.bootstrap.Modal.getInstance(modalElement)
            : null;

        if (modalInstance) {
            modalInstance.hide();
        }

        updateEmployeeDirectory();
        updateStatistics();
    });

    loadEmployees();
});
