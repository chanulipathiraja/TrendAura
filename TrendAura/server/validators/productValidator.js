const { body, validationResult } = require("express-validator");

/*
=========================================================
PRODUCT VALIDATION RULES
=========================================================
*/

exports.productValidationRules = [

    // -----------------------------------------------------
    // PRODUCT NAME
    // -----------------------------------------------------

    body("name")
        .trim()
        .notEmpty()
        .withMessage("Product name is required")
        .isLength({ min: 3, max: 150 })
        .withMessage(
            "Product name must be between 3 and 150 characters"
        ),

    // -----------------------------------------------------
    // CATEGORY
    // -----------------------------------------------------

    body("category_id")
        .notEmpty()
        .withMessage("Category is required")
        .isInt({ min: 1 })
        .withMessage("Invalid category"),

    // -----------------------------------------------------
    // BRAND
    // -----------------------------------------------------

    body("brand_id")
        .notEmpty()
        .withMessage("Brand is required")
        .isInt({ min: 1 })
        .withMessage("Invalid brand"),

    // -----------------------------------------------------
    // PRICE
    // -----------------------------------------------------

    body("price")
        .notEmpty()
        .withMessage("Price is required")
        .isFloat({ min: 0.01 })
        .withMessage(
            "Price must be greater than 0"
        ),

    // -----------------------------------------------------
    // DISCOUNT PRICE
    // -----------------------------------------------------

    body("discount_price")
        .optional({
            values: "falsy"
        })
        .isFloat({ min: 0 })
        .withMessage(
            "Invalid discount price"
        ),

    // -----------------------------------------------------
    // STOCK
    // -----------------------------------------------------

    body("stock")
        .notEmpty()
        .withMessage("Stock is required")
        .isInt({ min: 0 })
        .withMessage(
            "Stock cannot be negative"
        ),

    // -----------------------------------------------------
    // SKU
    // -----------------------------------------------------

    body("sku")
        .trim()
        .notEmpty()
        .withMessage("SKU is required")
        .isLength({ min: 3, max: 50 })
        .withMessage(
            "SKU must be between 3 and 50 characters"
        ),

    // -----------------------------------------------------
    // DESCRIPTION
    // -----------------------------------------------------

    body("description")
        .optional({
            values: "falsy"
        })
        .isLength({ max: 5000 })
        .withMessage(
            "Description is too long"
        ),

    // -----------------------------------------------------
    // STATUS
    // -----------------------------------------------------
    // Frontend uses:
    // active
    // inactive
    // draft
    // -----------------------------------------------------

    body("status")
        .optional({
            values: "falsy"
        })
        .isIn([
            "active",
            "inactive",
            "draft",
            "Active",
            "Inactive",
            "Draft"
        ])
        .withMessage(
            "Invalid status"
        ),

    // -----------------------------------------------------
    // FEATURED
    // -----------------------------------------------------
    // Frontend FormData sends:
    // "1" or "0"
    // -----------------------------------------------------

    body("featured")
        .optional({
            values: "falsy"
        })
        .custom((value) => {

            const validValues = [
                "0",
                "1",
                "true",
                "false",
                true,
                false,
                0,
                1
            ];

            if (!validValues.includes(value)) {
                throw new Error(
                    "Featured must be true or false"
                );
            }

            return true;
        })

];


/*
=========================================================
VALIDATION MIDDLEWARE
=========================================================
*/

exports.validate = (req, res, next) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {

        console.log(
            "❌ PRODUCT VALIDATION ERRORS:"
        );

        console.log(errors.array());

        return res.status(422).json({

            success: false,

            message: "Validation Failed",

            errors: errors.array()

        });
    }

    next();
};