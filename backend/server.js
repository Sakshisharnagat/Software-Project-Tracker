const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

const dbPath = path.join(__dirname, "db.json");

// Read JSON database
function readDatabase() {
    const data = fs.readFileSync(dbPath, "utf8");
    return JSON.parse(data);
}

// Write JSON database
function writeDatabase(data) {
    fs.writeFileSync(
        dbPath,
        JSON.stringify(data, null, 2)
    );
}

// Home page
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "../frontend/index.html")
    );
});

// Test API
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Software Project Tracker API is working!"
    });
});

// Get all projects
app.get("/api/projects", (req, res) => {
    const db = readDatabase();
    res.json(db.projects);
});

// Get one project
app.get("/api/projects/:id", (req, res) => {
    const db = readDatabase();

    const project = db.projects.find(
        p => p.id === Number(req.params.id)
    );

    if (!project) {
        return res.status(404).json({
            message: "Project not found"
        });
    }

    res.json(project);
});

// Create project
app.post("/api/projects", (req, res) => {
    const db = readDatabase();

    const newProject = {
        id: Date.now(),
        name: req.body.name,
        description: req.body.description || "",
        client: req.body.client || "",
        startDate: req.body.startDate || "",
        endDate: req.body.endDate || "",
        teamSize: Number(req.body.teamSize || 1),
        manager: req.body.manager || "",
        estimatedHours: Number(req.body.estimatedHours || 0),
        actualHours: Number(req.body.actualHours || 0),
        estimatedCost: Number(req.body.estimatedCost || 0),
        actualCost: Number(req.body.actualCost || 0),
        status: req.body.status || "Planning",
        createdAt: new Date().toISOString()
    };

    db.projects.push(newProject);
    writeDatabase(db);

    res.status(201).json(newProject);
});

// Update project
app.put("/api/projects/:id", (req, res) => {
    const db = readDatabase();

    const index = db.projects.findIndex(
        p => p.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Project not found"
        });
    }

    db.projects[index] = {
        ...db.projects[index],
        ...req.body,
        estimatedHours: Number(
            req.body.estimatedHours ?? db.projects[index].estimatedHours
        ),
        actualHours: Number(
            req.body.actualHours ?? db.projects[index].actualHours
        ),
        estimatedCost: Number(
            req.body.estimatedCost ?? db.projects[index].estimatedCost
        ),
        actualCost: Number(
            req.body.actualCost ?? db.projects[index].actualCost
        )
    };

    writeDatabase(db);

    res.json(db.projects[index]);
});

// Delete project
app.delete("/api/projects/:id", (req, res) => {
    const db = readDatabase();

    const projectId = Number(req.params.id);

    const projectExists = db.projects.some(
        p => p.id === projectId
    );

    if (!projectExists) {
        return res.status(404).json({
            message: "Project not found"
        });
    }

    db.projects = db.projects.filter(
        p => p.id !== projectId
    );

    db.tasks = db.tasks.filter(
        t => t.projectId !== projectId
    );

    writeDatabase(db);

    res.json({
        success: true,
        message: "Project deleted successfully"
    });
});

// Dashboard statistics
app.get("/api/dashboard", (req, res) => {
    const db = readDatabase();

    const projects = db.projects;

    const totalProjects = projects.length;

    const completedProjects = projects.filter(
        p => p.status === "Completed"
    ).length;

    const runningProjects = projects.filter(
        p => p.status === "In Progress"
    ).length;

    const estimatedCost = projects.reduce(
        (sum, p) => sum + Number(p.estimatedCost || 0),
        0
    );

    const actualCost = projects.reduce(
        (sum, p) => sum + Number(p.actualCost || 0),
        0
    );

    const estimatedHours = projects.reduce(
        (sum, p) => sum + Number(p.estimatedHours || 0),
        0
    );

    const actualHours = projects.reduce(
        (sum, p) => sum + Number(p.actualHours || 0),
        0
    );

    res.json({
        totalProjects,
        completedProjects,
        runningProjects,
        estimatedCost,
        actualCost,
        estimatedHours,
        actualHours,
        costVariance: actualCost - estimatedCost,
        timeVariance: actualHours - estimatedHours
    });
});

app.listen(PORT, () => {
    console.log(
        `Server running at http://localhost:${PORT}`
    );
});