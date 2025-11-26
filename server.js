const express = require('express');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT =  process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser());

function loadUsers() {
    const dataPath = path.join(__dirname, 'users.json');
    if (!fs.existsSync(dataPath)) {
        fs.writeFileSync(dataPath, JSON.stringify([]));
    }
    const data = fs.readFileSync(dataPath);
    return JSON.parse(data);
} 
function saveUsers(users) {
    const dataPath = path.join(__dirname, 'users.json');
    fs.writeFileSync(dataPath, JSON.stringify(users, null, 2));
}

// deploy an API that allows authenticated users to log a new workout, accept date, exercise type, duration, calories burned and notes(optional) in the request body
app.post('/log-workout', (req, res) => {
    const { date, exerciseType, duration, caloriesBurned, notes } = req.body;
    const username = req.cookies.username;
    if (!username) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const users = loadUsers();
    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    if (!user.workouts) {
        user.workouts = [];
    }
    user.workouts.push({ date, exerciseType, duration, caloriesBurned, notes });
    saveUsers(users);
    res.status(201).json({ message: 'Workout logged successfully' });
});

// deploy an API that returns all workouts
app.get('/workouts', (req, res) => {
    const username = req.cookies.username;
    if (!username) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const users = loadUsers();
    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(user.workouts || []);
});

// update an existing workout, allow users to update a previously logged workout
app.put('/workouts/:index', (req, res) => {
    const { index } = req.params;
    const { date, exerciseType, duration, caloriesBurned, notes } = req.body;
    const username = req.cookies.username;
    if (!username) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const users = loadUsers();
    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    if (!user.workouts || index < 0 || index >= user.workouts.length) {
        return res.status(404).json({ message: 'Workout not found' });
    }
    user.workouts[index] = { date, exerciseType, duration, caloriesBurned, notes };
    saveUsers(users);
    res.json({ message: 'Workout updated successfully' });
});

// allow users or admins to delete workout entries 
app.delete('/workouts/:index', (req, res) => {
    const { index } = req.params;
    const username = req.cookies.username;
    if (!username) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const users = loadUsers();
    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    if (!user.workouts || index < 0 || index >= user.workouts.length) {
        return res.status(404).json({ message: 'Workout not found' });
    }
    user.workouts.splice(index, 1);
    saveUsers(users);
    res.json({ message: 'Workout deleted successfully' });
});

app.get('/', (req, res) => {
    res.send('Workout Tracker API is running');
}); 

// run the server
app.listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
}); 
 