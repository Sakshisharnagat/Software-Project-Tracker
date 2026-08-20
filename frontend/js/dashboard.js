async function loadDashboard() {

    try {

        const response = await fetch("/api/dashboard");

        if (!response.ok) {
            throw new Error("Failed to load dashboard");
        }

        const data = await response.json();

        document.getElementById("totalProjects").textContent =
            data.totalProjects;

        document.getElementById("completedProjects").textContent =
            data.completedProjects;

        document.getElementById("runningProjects").textContent =
            data.runningProjects;

        document.getElementById("costVariance").textContent =
            formatCurrency(data.costVariance);

        createCostChart(data);

        createHoursChart(data);

        loadRecentProjects();

    } catch (error) {

        console.error("Dashboard Error:", error);

    }
}


function formatCurrency(value) {

    return "₹" + Number(value || 0).toLocaleString("en-IN");

}


function createCostChart(data) {

    const canvas = document.getElementById("costChart");

    new Chart(canvas, {

        type: "bar",

        data: {

            labels: ["Estimated", "Actual"],

            datasets: [{

                label: "Cost",

                data: [
                    data.estimatedCost,
                    data.actualCost
                ]

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true
                }
            }

        }

    });

}


function createHoursChart(data) {

    const canvas = document.getElementById("hoursChart");

    new Chart(canvas, {

        type: "bar",

        data: {

            labels: ["Estimated", "Actual"],

            datasets: [{

                label: "Hours",

                data: [
                    data.estimatedHours,
                    data.actualHours
                ]

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true
                }
            }

        }

    });

}


async function loadRecentProjects() {

    const response = await fetch("/api/projects");

    const projects = await response.json();

    const container =
        document.getElementById("recentProjects");

    if (projects.length === 0) {

        container.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-4">
                    No projects available yet.
                </td>
            </tr>
        `;

        return;
    }

    const recentProjects = projects.slice(-5).reverse();

    container.innerHTML = recentProjects.map(project => `

        <tr>

            <td>
                <strong>${project.name}</strong>
            </td>

            <td>
                ${project.manager || "-"}
            </td>

            <td>
                <span class="badge bg-light text-dark">
                    ${project.status}
                </span>
            </td>

            <td>
                ${formatCurrency(project.estimatedCost)}
            </td>

            <td>
                ${formatCurrency(project.actualCost)}
            </td>

        </tr>

    `).join("");

}


document.addEventListener("DOMContentLoaded", loadDashboard);