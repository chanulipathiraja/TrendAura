const Brand = require("../models/brandModel");

exports.getAll = async (req, res) => {
  try {
    const brands = await Brand.getAll();

    res.json({
      success: true,
      data: brands
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

exports.getById = async (req, res) => {
  try {

    const brand = await Brand.getById(req.params.id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found"
      });
    }

    res.json({
      success: true,
      data: brand
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

exports.create = async (req, res) => {

  try {

    const { brand_name, description, logo } = req.body;

    await Brand.create(
      brand_name,
      description,
      logo
    );

    res.status(201).json({
      success: true,
      message: "Brand Created Successfully"
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};

exports.update = async (req, res) => {

  try {

    const { brand_name, description, logo } = req.body;

    await Brand.update(
      req.params.id,
      brand_name,
      description,
      logo
    );

    res.json({
      success: true,
      message: "Brand Updated Successfully"
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};

exports.remove = async (req, res) => {

  try {

    await Brand.delete(req.params.id);

    res.json({
      success: true,
      message: "Brand Deleted Successfully"
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};