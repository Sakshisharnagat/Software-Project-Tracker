// ======================================================
// PROJECTS.JS
// Add Project + Edit Project + List + Search + Filter + Delete
// ======================================================

document.addEventListener("DOMContentLoaded", function () {

    // --------------------------------------------------
    // ELEMENTS
    // --------------------------------------------------

    const projectForm = document.getElementById("projectForm");
    const projectsTable = document.getElementById("projectsTable");

    const searchInput =
        document.getElementById("searchProject");

    const statusFilter =
        document.getElementById("statusFilter");


    let allProjects = [];


    // ==================================================
    // 1. ADD / EDIT PROJECT
    // ==================================================

    if (projectForm) {

        const urlParams =
            new URLSearchParams(window.location.search);

        const editId =
            urlParams.get("edit");


        // ----------------------------------------------
        // EDIT MODE
        // ----------------------------------------------

        if (editId) {

            loadProjectForEdit(editId);

        }


        projectForm.addEventListener("submit", async function (event) {

            event.preventDefault();


            const projectData = {

                name:
                    document.getElementById("name").value.trim(),

                description:
                    document.getElementById("description").value.trim(),

                client:
                    document.getElementById("client").value.trim(),

                manager:
                    document.getElementById("manager").value.trim(),

                startDate:
                    document.getElementById("startDate").value,

                endDate:
                    document.getElementById("endDate").value,

                teamSize:
                    Number(document.getElementById("teamSize").value),

                status:
                    document.getElementById("status").value,

                estimatedHours:
                    Number(document.getElementById("estimatedHours").value),

                actualHours:
                    Number(
                        document.getElementById("actualHours").value || 0
                    ),

                estimatedCost:
                    Number(document.getElementById("estimatedCost").value),

                actualCost:
                    Number(
                        document.getElementById("actualCost").value || 0
                    )

            };


            try {

                let response;


                // ======================================
                // EDIT EXISTING PROJECT
                // ======================================

                if (editId) {

                    response = await fetch(
                        `/api/projects/${editId}`,
                        {
                            method: "PUT",

                            headers: {
                                "Content-Type": "application/json"
                            },

                            body: JSON.stringify(projectData)
                        }
                    );

                }


                // ======================================
                // CREATE NEW PROJECT
                // ======================================

                else {

                    response = await fetch(
                        "/api/projects",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type": "application/json"
                            },

                            body: JSON.stringify(projectData)
                        }
                    );

                }


                const result =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        result.message ||
                        "Operation failed"
                    );

                }


                // ======================================
                // SUCCESS
                // ======================================

                if (editId) {

                    alert(
                        "Project updated successfully!"
                    );


                    window.location.href =
                        `project-details.html?id=${editId}`;

                }

                else {

                    alert(
                        "Project created successfully!"
                    );


                    window.location.href =
                        "projects.html";

                }


            }

            catch (error) {

                console.error(error);

                alert(
                    "Unable to save project. Please try again."
                );

            }

        });

    }


    // ==================================================
    // 2. LOAD PROJECT FOR EDIT
    // ==================================================

    async function loadProjectForEdit(id) {

        try {

            const response =
                await fetch(`/api/projects/${id}`);


            if (!response.ok) {

                throw new Error(
                    "Project not found"
                );

            }


            const project =
                await response.json();


            // Fill form fields

            document.getElementById("name").value =
                project.name || "";

            document.getElementById("description").value =
                project.description || "";

            document.getElementById("client").value =
                project.client || "";

            document.getElementById("manager").value =
                project.manager || "";

            document.getElementById("startDate").value =
                project.startDate || "";

            document.getElementById("endDate").value =
                project.endDate || "";

            document.getElementById("teamSize").value =
                project.teamSize || "";

            document.getElementById("status").value =
                project.status || "Planning";

            document.getElementById("estimatedHours").value =
                project.estimatedHours || "";

            document.getElementById("actualHours").value =
                project.actualHours || 0;

            document.getElementById("estimatedCost").value =
                project.estimatedCost || "";

            document.getElementById("actualCost").value =
                project.actualCost || 0;


            // Change heading

            const heading =
                document.querySelector("h1");

            if (heading) {

                heading.textContent =
                    "Edit Project";

            }


            // Change description

            const pageDescription =
                document.querySelector(".page-description");

            if (pageDescription) {

                pageDescription.textContent =
                    "Update project information and actual performance.";

            }


            // Change submit button

            const submitButton =
                projectForm.querySelector(
                    'button[type="submit"], input[type="submit"]'
                );


            if (submitButton) {

                if (submitButton.tagName === "BUTTON") {

                    submitButton.textContent =
                        "Save Changes";

                }

                else {

                    submitButton.value =
                        "Save Changes";

                }

            }


        }

        catch (error) {

            console.error(error);

            alert(
                "Unable to load project for editing."
            );

        }

    }


    // ==================================================
    // 3. LOAD PROJECT LIST
    // ==================================================

    async function loadProjects() {

        if (!projectsTable) {

            return;

        }


        try {

            const response =
                await fetch("/api/projects");


            if (!response.ok) {

                throw new Error(
                    "Unable to fetch projects"
                );

            }


            allProjects =
                await response.json();


            displayProjects(allProjects);

        }

        catch (error) {

            console.error(error);


            projectsTable.innerHTML = `

                <tr>

                    <td
                        colspan="7"
                        class="text-center py-5 text-danger">

                        Unable to load projects.

                    </td>

                </tr>

            `;

        }

    }


    // ==================================================
    // 4. DISPLAY PROJECTS
    // ==================================================

    function displayProjects(projects) {

        if (!projects || projects.length === 0) {

            projectsTable.innerHTML = `

                <tr>

                    <td
                        colspan="7"
                        class="text-center py-5">

                        No projects found.

                    </td>

                </tr>

            `;

            return;

        }


        projectsTable.innerHTML = "";


        projects.forEach(function (project) {

            const estimatedCost =
                Number(project.estimatedCost || 0);

            const actualCost =
                Number(project.actualCost || 0);

            const variance =
                actualCost - estimatedCost;


            const varianceClass =
                variance <= 0
                    ? "variance-positive"
                    : "variance-negative";


            const row =
                document.createElement("tr");


            row.innerHTML = `

                <td>

                    <span class="project-name">
                        ${escapeHTML(project.name)}
                    </span>

                    <span class="project-client">
                        ${escapeHTML(project.client || "No client")}
                    </span>

                </td>


                <td>
                    ${escapeHTML(project.manager || "-")}
                </td>


                <td>

                    <span class="status-badge ${getStatusClass(project.status)}">

                        ${escapeHTML(project.status)}

                    </span>

                </td>


                <td>
                    ₹${formatNumber(estimatedCost)}
                </td>


                <td>
                    ₹${formatNumber(actualCost)}
                </td>


                <td class="${varianceClass}">

                    ${variance < 0 ? "-" : "+"}
                    ₹${formatNumber(Math.abs(variance))}

                </td>


                <td>

                    <div class="action-buttons">

                        <a
                            href="project-details.html?id=${project.id}"
                            class="action-btn">

                            View

                        </a>


                        <button
                            type="button"
                            class="action-btn delete-btn"
                            data-id="${project.id}">

                            Delete

                        </button>

                    </div>

                </td>

            `;


            const deleteButton =
                row.querySelector(".delete-btn");


            deleteButton.addEventListener(
                "click",
                function () {

                    deleteProject(project.id);

                }
            );


            projectsTable.appendChild(row);

        });

    }


    // ==================================================
    // 5. SEARCH
    // ==================================================

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            filterProjects
        );

    }


    // ==================================================
    // 6. STATUS FILTER
    // ==================================================

    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            filterProjects
        );

    }


    // ==================================================
    // 7. FILTER PROJECTS
    // ==================================================

    function filterProjects() {

        const searchText =
            searchInput
                ? searchInput.value.toLowerCase().trim()
                : "";


        const selectedStatus =
            statusFilter
                ? statusFilter.value
                : "All";


        const filteredProjects =
            allProjects.filter(function (project) {

                const projectName =
                    (project.name || "").toLowerCase();

                const client =
                    (project.client || "").toLowerCase();

                const manager =
                    (project.manager || "").toLowerCase();


                const matchesSearch =

                    projectName.includes(searchText) ||

                    client.includes(searchText) ||

                    manager.includes(searchText);


                const matchesStatus =

                    selectedStatus === "All" ||

                    project.status === selectedStatus;


                return (
                    matchesSearch &&
                    matchesStatus
                );

            });


        displayProjects(filteredProjects);

    }


    // ==================================================
    // 8. DELETE PROJECT
    // ==================================================

    async function deleteProject(id) {

        const confirmation =
            confirm(
                "Are you sure you want to delete this project?"
            );


        if (!confirmation) {

            return;

        }


        try {

            const response =
                await fetch(
                    `/api/projects/${id}`,
                    {
                        method: "DELETE"
                    }
                );


            const result =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    result.message ||
                    "Delete failed"
                );

            }


            alert(
                "Project deleted successfully!"
            );


            loadProjects();

        }

        catch (error) {

            console.error(error);


            alert(
                "Unable to delete project."
            );

        }

    }


    // ==================================================
    // 9. FORMAT NUMBER
    // ==================================================

    function formatNumber(value) {

        return Number(value || 0)
            .toLocaleString("en-IN");

    }


    // ==================================================
    // 10. STATUS CLASS
    // ==================================================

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


    // ==================================================
    // 11. HTML SAFETY
    // ==================================================

    function escapeHTML(value) {

        const div =
            document.createElement("div");


        div.textContent =
            value || "";


        return div.innerHTML;

    }


    // ==================================================
    // 12. START PROJECT LIST
    // ==================================================

    loadProjects();

});