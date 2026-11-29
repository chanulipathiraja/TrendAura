const ProductService = require("../services/productService");

// ================================
// GET ALL PRODUCTS
// ================================
exports.getAll = async (req, res) => {
    try {

        const products = await ProductService.getAllProducts(req.query);

        res.status(200).json({
            success: true,
            ...products
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// ================================
// GET PRODUCT BY ID
// ================================
exports.getById = async (req, res) => {

    try {

        const product =
            await ProductService.getProductById(
                req.params.id
            );

        if (!product) {

            return res.status(404).json({

                success: false,

                message: "Product not found"

            });

        }

        res.json({

            success: true,

            data: product

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ================================
// CREATE PRODUCT
// ================================
exports.create = async (req, res) => {
  try {
    console.log("=================================");
    console.log("🟢 CREATE PRODUCT REQUEST");
    console.log("BODY:", req.body);
    console.log("FILES:", req.files);
    console.log("=================================");

    const result = await ProductService.createProduct(
      req.body,
      req.files
    );

    console.log("✅ PRODUCT SERVICE RESULT:", result);

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: result,
    });

  } catch (error) {

    console.log("=================================");
    console.log("🔴 CREATE PRODUCT BACKEND ERROR");
    console.log("ERROR MESSAGE:", error.message);
    console.log("ERROR NAME:", error.name);
    console.log("ERROR STACK:", error.stack);
    console.log("=================================");

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create product",
    });
  }
};

// ================================
// UPDATE PRODUCT
// ================================
exports.update = async (req, res) => {

    try {

        const result =
            await ProductService.updateProduct(

                req.params.id,

                req.body,

                req.files

            );

        res.json({

            success: true,

            message: "Product updated successfully",

            data: result

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ================================
// DELETE PRODUCT
// ================================
exports.remove = async (req, res) => {

    try {

        await ProductService.deleteProduct(
            req.params.id
        );

        res.json({

            success: true,

            message: "Product deleted successfully"

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ================================
// SEARCH PRODUCTS
// ================================
exports.search = async (req, res) => {

    try {

        const result =
            await ProductService.searchProducts(
                req.query.keyword || ""
            );

        res.json({

            success: true,

            ...result

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ================================
// FEATURED PRODUCTS
// ================================
exports.featured = async (req, res) => {

    try {

        const products =
            await ProductService.getFeaturedProducts();

        res.json({

            success: true,

            data: products

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ================================
// RELATED PRODUCTS
// ================================
exports.related = async (req, res) => {

    try {

        const products =
            await ProductService.getRelatedProducts(

                req.params.category,

                req.params.id

            );

        res.json({

            success: true,

            data: products

        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};