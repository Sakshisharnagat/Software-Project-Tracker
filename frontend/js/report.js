document.addEventListener("DOMContentLoaded", function () {

    loadReports();

});


async function loadReports() {

    try {

        const response = await fetch("/api/projects");

        if (!response.ok) {
            throw new Error("Failed to fetch projects");
        }

        const projects = await response.json();

        generateReport(projects);

    } catch (error) {

        console.error("Report Error:", error);

        alert("Unable to load project reports.");

    }

}


function generateReport(projects) {

    let totalProjects = projects.length;

    let totalEstimatedHours = 0;
    let totalActualHours = 0;

    let totalEstimatedCost = 0;
    let totalActualCost = 0;


    const tableBody =
        document.getElementById("reportTableBody");

    tableBody.innerHTML = "";


    projects.forEach(project => {

        const estimatedHours =
            Number(project.estimatedHours) || 0;

        const actualHours =
            Number(project.actualHours) || 0;

        const estimatedCost =
            Number(project.estimatedCost) || 0;

        const actualCost =
            Number(project.actualCost) || 0;


        totalEstimatedHours += estimatedHours;
        totalActualHours += actualHours;

        totalEstimatedCost += estimatedCost;
        totalActualCost += actualCost;


        const hourVariance =
            actualHours - estimatedHours;

        const costVariance =
            actualCost - estimatedCost;


        const row = document.createElement("tr");


        row.innerHTML = `

            <td>
                ${project.name || "N/A"}
            </td>

            <td>
                <span class="badge bg-secondary">
                    ${project.status || "N/A"}
                </span>
            </td>

            <td>
                ${estimatedHours}
            </td>

            <td>
                ${actualHours}
            </td>

            <td class="${hourVariance > 0 ? "text-danger" : "text-success"}">
                ${hourVariance}
            </td>

            <td>
                ₹${estimatedCost.toLocaleString("en-IN")}
            </td>

            <td>
                ₹${actualCost.toLocaleString("en-IN")}
            </td>

            <td class="${costVariance > 0 ? "text-danger" : "text-success"}">
                ₹${costVariance.toLocaleString("en-IN")}
            </td>

        `;


        tableBody.appendChild(row);

    });


    // Summary

    document.getElementById("totalProjects").textContent =
        totalProjects;


    document.getElementById("estimatedHours").textContent =
        totalEstimatedHours;


    document.getElementById("actualHours").textContent =
        totalActualHours;


    const totalCostVariance =
        totalActualCost - totalEstimatedCost;


    document.getElementById("costVariance").textContent =
        "₹" + totalCostVariance.toLocaleString("en-IN");


    createHoursChart(
        projects
    );


    createCostChart(
        projects
    );

}


function createHoursChart(projects) {

    const labels =
        projects.map(project => project.name);

    const estimated =
        projects.map(project =>
            Number(project.estimatedHours) || 0
        );

    const actual =
        projects.map(project =>
            Number(project.actualHours) || 0
        );


    const ctx =
        document.getElementById("hoursChart");


    new Chart(ctx, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [

                {
                    label: "Estimated Hours",
                    data: estimated
                },

                {
                    label: "Actual Hours",
                    data: actual
                }

            ]

        },

        options: {

            responsive: true,

            plugins: {

                legend: {
                    position: "top"
                }

            }

        }

    });

}


function createCostChart(projects) {

    const labels =
        projects.map(project => project.name);


    const estimated =
        projects.map(project =>
            Number(project.estimatedCost) || 0
        );


    const actual =
        projects.map(project =>
            Number(project.actualCost) || 0
        );


    const ctx =
        document.getElementById("costChart");


    new Chart(ctx, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [

                {
                    label: "Estimated Cost",
                    data: estimated
                },

                {
                    label: "Actual Cost",
                    data: actual
                }

            ]

        },

        options: {

            responsive: true,

            plugins: {

                legend: {
                    position: "top"
                }

            }

        }

    });

}