'use strict';

// ############################################# //
// ##### Server Setup for House Management API #####
// ############################################# //

// Importing packages
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Initialize Express app
const app = express();
// Define the port for the server to listen on
const port = process.env.PORT || 3000; // Default port set to 3000

// Middleware setup
// Enable CORS (Cross-Origin Resource Sharing) for all routes
app.use(cors());
// Enable Express to parse JSON formatted request bodies
app.use(express.json());

// MongoDB connection string.
// This string is generated from the inputs provided in the UI.
mongoose.connect('mongodb+srv://usernov7:12345@cluster0.f9d6o.gcp.mongodb.net/houseinventory', {
    useNewUrlParser: true, // Use the new URL parser instead of the deprecated one
    useUnifiedTopology: true // Use the new server discovery and monitoring engine
})
.then(() => {
    console.log('Connected to MongoDB');
    // Start the Express server only after successfully connecting to MongoDB
    app.listen(port, () => {
        console.log('House API Server is running on port ' + port);
    });
})
.catch((error) => {
    // Log any errors that occur during the MongoDB connection
    console.error('Error connecting to MongoDB:', error);
});


// ############################################# //
// ##### House Model Setup #####
// ############################################# //

// Define Mongoose Schema Class
const Schema = mongoose.Schema;

// Create a Schema object for the House model
// This schema defines the structure of house documents in the MongoDB collection.
const houseSchema = new Schema({
    street: { type: String, required: true  },
    number: { type: Number, required: true  },
    apartment: { type: Boolean }
});

// Create a Mongoose model from the houseSchema.
// This model provides an interface to interact with the 'houses' collection in MongoDB.
// Mongoose automatically pluralizes "House" to "houses" for the collection name.
const House = mongoose.model("House", houseSchema);


// ############################################# //
// ##### House API Routes Setup #####
// ############################################# //

// Create an Express Router instance to handle house-related routes.
const router = express.Router();

// Mount the router middleware at the '/api/houses' path.
// All routes defined on this router will be prefixed with '/api/houses'.
app.use('/api/houses', router);

// Route to get all houses from the database.
// Handles GET requests to '/api/houses/'.
router.route("/")
    .get(async (req, res) => { // Added async
        try {
            const houses = await House.find(); // Added await
            res.json(houses);
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to get a specific house by its ID.
// Handles GET requests to '/api/houses/:id'.
router.route("/:id")
    .get(async (req, res) => { // Added async
        try {
            const house = await House.findById(req.params.id); // Added await
            res.json(house);
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to add a new house to the database.
// Handles POST requests to '/api/houses/add'.
router.route("/add")
    .post(async (req, res) => { // Added async
        // Extract attributes from the request body.
        const street = req.body.street;
        const number = req.body.number;
        const apartment = req.body.apartment;

        // Create a new House object using the extracted data.
        const newHouse = new House({
            street,
            number,
            apartment
        });

        try {
            await newHouse.save(); // Added await
            res.json("House added!");
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to update an existing house by its ID.
// Handles PUT requests to '/api/houses/update/:id'.
router.route("/update/:id")
    .put(async (req, res) => { // Added async
        try {
            const house = await House.findById(req.params.id); // Added await
            if (!house) {
                return res.status(404).json("Error: House not found");
            }

            // Update the house's attributes with data from the request body.
            house.street = req.body.street;
                house.number = req.body.number;
                house.apartment = req.body.apartment;

            await house.save(); // Added await
            res.json("House updated!");
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to delete a house by its ID.
// Handles DELETE requests to '/api/houses/delete/:id'.
router.route("/delete/:id")
    .delete(async (req, res) => { // Added async
        try {
            const deletedHouse = await House.findByIdAndDelete(req.params.id); // Added await
            if (!deletedHouse) {
                return res.status(404).json("Error: House not found");
            }
            res.json("House deleted.");
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });