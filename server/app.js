require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db.config");
const app = express();
const cors = require("cors");
const port = process.env.PORT || 3000;

const authRoutes = require('./routes/auth.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const masterRoutes = require('./routes/master.routes');
const seatMatrixRoutes = require('./routes/seatMatrix.routes');
const applicantRoutes = require('./routes/applicant.routes');
const admissionRoutes = require('./routes/admission.routes');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/master', masterRoutes);
app.use('/api/seat-matrix', seatMatrixRoutes);
app.use('/api/applicants', applicantRoutes);
app.use('/api/admission', admissionRoutes);


app.listen(port,()=>{
    console.log(`Server is running on port ${port}`);
    connectDB();
})