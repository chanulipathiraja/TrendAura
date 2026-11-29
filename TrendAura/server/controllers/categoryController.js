const Category = require("../models/categoryModel");

// Get All Categories
exports.getAll = async (req, res) => {

    try {

        const categories = await Category.getAll();

        res.json({
            success: true,
            data: categories
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// Get Category By ID
exports.getById = async (req, res) => {

    try {

        const category = await Category.getById(req.params.id);

        if (!category) {

            return res.status(404).json({
                success: false,
                message: "Category not found"
            });

        }

        res.json({
            success: true,
            data: category
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// Create Category
exports.create = async (req, res) => {

    try {

        const { category_name, description } = req.body;

        if (!category_name) {

            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });

        }

        await Category.create(category_name, description);

        res.status(201).json({
            success: true,
            message: "Category Created Successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// Update Category
exports.update = async (req, res) => {

    try {

        const { category_name, description } = req.body;

        await Category.update(
            req.params.id,
            category_name,
            description
        );

        res.json({
            success: true,
            message: "Category Updated Successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// Delete Category
exports.remove = async (req, res) => {

    try {

        await Category.delete(req.params.id);

        res.json({
            success: true,
            message: "Category Deleted Successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};