// ======================================================
// PROJECT DETAILS
// ======================================================

document.addEventListener("DOMContentLoaded", function () {

    loadProjectDetails();

});


// ======================================================
// GET PROJECT ID FROM URL
// ======================================================

function getProjectId() {

    const params =
        new URLSearchParams(window.location.search);

    return params.get("id");

}


// ======================================================
// LOAD PROJECT
// ======================================================

async function loadProjectDetails() {

    const projectId =
        getProjectId();


    if (!projectId) {

        showError("Project ID is missing.");

        return;

    }


    try {

        const response =
            await fetch(`/api/projects/${projectId}`);


        if (!response.ok) {

            throw new Error(
                "Project not found"
            );

        }


        const project =
            await response.json();


        displayProject(project);


    } catch (error) {

        console.error(error);

        showError(
            "Unable to load project details."
        );

    }

}


// ======================================================
// DISPLAY PROJECT
// ======================================================

function displayProject(project) {


    document.getElementById("projectName").textContent =
        project.name || "-";


    document.getElementById("projectDescription").textContent =
        project.description || "No description available";


    document.getElementById("projectClient").textContent =
        project.client || "-";


    document.getElementById("projectManager").textContent =
        project.manager || "-";


    document.getElementById("teamSize").textContent =
        `${project.teamSize || 0} Members`;


    document.getElementById("projectStatus").textContent =
        project.status || "-";


    document.getElementById("projectStatus").className =
        `status-badge ${getStatusClass(project.status)}`;


    document.getElementById("startDate").textContent =
        formatDate(project.startDate);


    document.getElementById("endDate").textContent =
        formatDate(project.endDate);


    document.getElementById("projectDuration").textContent =
        calculateDuration(
            project.startDate,
            project.endDate
        );


    // ==================================================
    // EDIT PROJECT BUTTON
    // ==================================================

    const editButton =
        document.getElementById("editProjectBtn");


    if (editButton) {

        editButton.href =
            `add-project.html?edit=${project.id}`;

    }


    // ==================================================
    // HOURS
    // ==================================================

    const estimatedHours =
        Number(project.estimatedHours || 0);

    const actualHours =
        Number(project.actualHours || 0);

    const hoursVariance =
        actualHours - estimatedHours;


    document.getElementById("estimatedHours").textContent =
        `${estimatedHours} hrs`;


    document.getElementById("actualHours").textContent =
        `${actualHours} hrs`;


    document.getElementById("hoursComparison").textContent =
        `${estimatedHours} → ${actualHours} hrs`;


    document.getElementById("hoursVariance").textContent =
        formatVariance(hoursVariance, " hrs");


    document.getElementById("hoursVarianceTable").textContent =
        formatVariance(hoursVariance, " hrs");


    // ==================================================
    // COST
    // ==================================================

    const estimatedCost =
        Number(project.estimatedCost || 0);

    const actualCost =
        Number(project.actualCost || 0);

    const costVariance =
        actualCost - estimatedCost;


    document.getElementById("estimatedCost").textContent =
        formatCurrency(estimatedCost);


    document.getElementById("actualCost").textContent =
        formatCurrency(actualCost);


    document.getElementById("costComparison").textContent =
        `${formatCurrency(estimatedCost)} → ${formatCurrency(actualCost)}`;


    document.getElementById("costVariance").textContent =
        formatVariance(
            costVariance,
            ""
        );


    document.getElementById("costVarianceTable").textContent =
        formatVariance(
            costVariance,
            ""
        );

}


// ======================================================
// STATUS
// ======================================================

function getStatusClass(status) {

    if (status === "Completed") {
        return "status-completed";
    }

    if (status === "Planning") {
        return "status-planning";
    }

    if (status === "On Hold") {
        return "status-hold";
    }

    return "status-progress";

}


// ======================================================
// CURRENCY
// ======================================================

function formatCurrency(value) {

    return "₹" +
        Number(value || 0)
            .toLocaleString("en-IN");

}


// ======================================================
// VARIANCE
// ======================================================

function formatVariance(value, suffix) {

    const number =
        Number(value || 0);


    if (number === 0) {

        return "No variance";

    }


    const sign =
        number > 0 ? "+" : "-";


    return `${sign}${Math.abs(number).toLocaleString("en-IN")}${suffix}`;

}


// ======================================================
// DATE
// ======================================================

function formatDate(date) {

    if (!date) {
        return "-";
    }


    const d =
        new Date(date);


    return d.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


// ======================================================
// DURATION
// ======================================================

function calculateDuration(start, end) {

    if (!start || !end) {
        return "-";
    }


    const startDate =
        new Date(start);

    const endDate =
        new Date(end);


    const difference =
        endDate - startDate;


    const days =
        Math.ceil(
            difference /
            (1000 * 60 * 60 * 24)
        ) + 1;


    return `${days} Days`;

}


// ======================================================
// ERROR
// ======================================================

function showError(message) {

    document.querySelector("main").innerHTML = `

        <div class="container py-5">

            <div class="alert alert-danger">

                ${message}

            </div>

            <a
                href="projects.html"
                class="btn btn-primary">

                ← Back to Projects

            </a>

        </div>

    `;

}