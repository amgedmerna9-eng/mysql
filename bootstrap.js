const { pool } = require("./db");

async function createTables(app, express) {
  app.use(express.json());
  await pool.query("CREATE DATABASE IF NOT EXISTS retail_store");
  await pool.query("USE retail_store");
  await pool.query(`
        CREATE TABLE IF NOT EXISTS Suppliers (
            SupplierID INT PRIMARY KEY AUTO_INCREMENT,
            SupplierName VARCHAR(255) NOT NULL,
            ContactNumber VARCHAR(20)
        )
    `);
  await pool.query(`
        CREATE TABLE IF NOT EXISTS Products (
            ProductID INT PRIMARY KEY AUTO_INCREMENT,
            ProductName VARCHAR(255),
            Price DECIMAL(10,2),
            StockQuantity INT,
            SupplierID INT,
            FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
        )
    `);

  app.post("/products", async (req, res) => {
    const { ProductName, Price, StockQuantity, SupplierID } = req.body;

    const [result] = await pool.query(
      `INSERT INTO Products
        (ProductName, Price, StockQuantity, SupplierID)
        VALUES (?, ?, ?, ?)`,
      [ProductName, Price, StockQuantity, SupplierID],
    );

    res.json({
      message: "Product added",
      id: result.insertId,
    });
  });
  app.get("/products", async (req, res) => {
    const [rows] = await pool.query("SELECT * FROM Products");

    res.json(rows);
  });
  app.get("/products/:id", async (req, res) => {
    const id = req.params.id;

    const [rows] = await pool.query(
      "SELECT * FROM Products WHERE ProductID = ?",
      [id],
    );

    res.json(rows);
  });
  app.put("/products/:id", async (req, res) => {
    const id = req.params.id;

    const { ProductName, Price, StockQuantity, SupplierID } = req.body;

    await pool.query(
      `UPDATE Products
         SET ProductName = ?,
             Price = ?,
             StockQuantity = ?,
             SupplierID = ?
         WHERE ProductID = ?`,
      [ProductName, Price, StockQuantity, SupplierID, id],
    );

    res.json({
      message: "Product updated",
    });
  });
  app.delete("/products/:id", async (req, res) => {
    const id = req.params.id;
    await pool.query("DELETE FROM Products WHERE ProductID = ?", [id]);
    res.json({
      message: "Product deleted",
    });
  });
  app.post("/suppliers", async (req, res) => {
    try {
      const { SupplierName, ContactNumber } = req.body;
      const [result] = await pool.query(
        `INSERT INTO Suppliers
            (SupplierName, ContactNumber)
            VALUES (?, ?)`,
        [SupplierName, ContactNumber],
      );
      res.status(201).json({
        message: "Supplier created successfully",
        SupplierID: result.insertId,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.get("/suppliers", async (req, res) => {
    try {
      const [rows] = await pool.query("SELECT * FROM Suppliers");
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.put("/suppliers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { SupplierName, ContactNumber } = req.body;
      const [result] = await pool.query(
        `UPDATE Suppliers
             SET SupplierName = ?,
                 ContactNumber = ?
             WHERE SupplierID = ?`,
        [SupplierName, ContactNumber, id],
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Supplier not found",
        });
      }
      res.json({
        message: "Supplier updated successfully",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.delete("/suppliers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [result] = await pool.query(
        "DELETE FROM Suppliers WHERE SupplierID = ?",
        [id],
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Supplier not found",
        });
      }
      res.json({
        message: "Supplier deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        message: "Cannot delete supplier because it may have related products.",
        error: error.message,
      });
    }
  });
  //sales
  app.post("/sales", async (req, res) => {
    try {
      const { ProductID, QuantitySold, SaleDate } = req.body;
      const [result] = await pool.query(
        `INSERT INTO Sales
            (ProductID, QuantitySold, SaleDate)
            VALUES (?, ?, ?)`,
        [ProductID, QuantitySold, SaleDate],
      );
      res.status(201).json({
        message: "Sale recorded successfully",
        SaleID: result.insertId,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.get("/sales", async (req, res) => {
    try {
      const [rows] = await pool.query("SELECT * FROM Sales");
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.get("/sales/product/:productId", async (req, res) => {
    try {
      const { productId } = req.params;
      const [rows] = await pool.query(
        "SELECT * FROM Sales WHERE ProductID = ?",
        [productId],
      );
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/database/add-category", async (req, res) => {
    try {
      await pool.query("ALTER TABLE Products ADD COLUMN Category VARCHAR(100)");

      res.json({
        message: "Category column added successfully",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.delete("/database/remove-category", async (req, res) => {
    try {
      await pool.query("ALTER TABLE Products DROP COLUMN Category");
      res.json({
        message: "Category column removed successfully",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.put("/database/change-contact-number", async (req, res) => {
    try {
      await pool.query(
        "ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15)",
      );
      res.json({
        message: "ContactNumber changed successfully",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.put("/database/product-name-not-null", async (req, res) => {
    try {
      await pool.query(
        "ALTER TABLE Products MODIFY COLUMN ProductName VARCHAR(255) NOT NULL",
      );
      res.json({
        message: "ProductName is now NOT NULL",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/initialize-data", async (req, res) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      // 1. Add FreshFoods Supplier
      const [supplierRows] = await connection.query(
        "SELECT SupplierID FROM Suppliers WHERE SupplierName = ?",
        ["FreshFoods"],
      );
      let supplierId;
      if (supplierRows.length > 0) {
        supplierId = supplierRows[0].SupplierID;
      } else {
        const [supplierResult] = await connection.query(
          `INSERT INTO Suppliers
                (SupplierName, ContactNumber)
                VALUES (?, ?)`,
          ["FreshFoods", "01001234567"],
        );
        supplierId = supplierResult.insertId;
      }
      // 2. Add Products
      const products = [
        ["Milk", 15.0, 50],
        ["Bread", 10.0, 30],
        ["Eggs", 20.0, 40],
      ];
      for (const product of products) {
        const [existing] = await connection.query(
          `SELECT ProductID FROM Products
                 WHERE ProductName = ? AND SupplierID = ?`,
          [product[0], supplierId],
        );
        if (existing.length === 0) {
          await connection.query(
            `INSERT INTO Products
                    (ProductName, Price, StockQuantity, SupplierID)
                    VALUES (?, ?, ?, ?)`,
            [product[0], product[1], product[2], supplierId],
          );
        }
      }

      // 3. Get Milk ID

      const [milkRows] = await connection.query(
        `SELECT ProductID FROM Products
             WHERE ProductName = ? AND SupplierID = ?`,
        ["Milk", supplierId],
      );

      const milkId = milkRows[0].ProductID;

      // 4. Record Sale

      const [existingSale] = await connection.query(
        `SELECT SaleID FROM Sales
             WHERE ProductID = ?
             AND QuantitySold = ?
             AND SaleDate = ?`,
        [milkId, 2, "2025-05-20"],
      );

      if (existingSale.length === 0) {
        await connection.query(
          `INSERT INTO Sales
                (ProductID, QuantitySold, SaleDate)
                VALUES (?, ?, ?)`,
          [milkId, 2, "2025-05-20"],
        );
      }
      await connection.commit();
      res.json({
        message: "All data inserted successfully",
        supplierId: supplierId,
        milkId: milkId,
      });
    } catch (error) {
      await connection.rollback();

      res.status(500).json({
        error: error.message,
      });
    } finally {
      connection.release();
    }
  });
  app.put("/products/bread/price", async (req, res) => {
    try {
      const [result] = await pool.query(
        `UPDATE Products
             SET Price = ?
             WHERE ProductName = ?`,
        [25.0, "Bread"],
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Bread not found",
        });
      }
      res.json({
        message: "Bread price updated to 25.00",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.delete("/products/eggs", async (req, res) => {
    try {
      const [result] = await pool.query(
        "DELETE FROM Products WHERE ProductName = ?",
        ["Eggs"],
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Eggs not found",
        });
      }
      res.json({
        message: "Eggs deleted successfully",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.get("/reports/total-sales", async (req, res) => {
    try {
      const [rows] = await pool.query(`
            SELECT
                Products.ProductID,
                Products.ProductName,
                COALESCE(SUM(Sales.QuantitySold), 0) AS TotalQuantitySold
            FROM Products
            LEFT JOIN Sales
            ON Products.ProductID = Sales.ProductID

            GROUP BY Products.ProductID, Products.ProductName
        `);
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.get("/reports/highest-stock", async (req, res) => {
    try {
      const [rows] = await pool.query(`
            SELECT *
            FROM Products
            ORDER BY StockQuantity DESC
            LIMIT 1
        `);
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.get("/reports/suppliers-start-with-f", async (req, res) => {
    try {
      const [rows] = await pool.query(`
            SELECT *
            FROM Suppliers
            WHERE SupplierName LIKE 'F%'
        `);

      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.get("/reports/unsold-products", async (req, res) => {
    try {
      const [rows] = await pool.query(`
            SELECT *
            FROM Products
            WHERE ProductID NOT IN (
                SELECT ProductID
                FROM Sales
            )
        `);
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  app.get("/reports/sales-details", async (req, res) => {
    try {
      const [rows] = await pool.query(`
            SELECT
                Products.ProductName,
                Sales.QuantitySold,
                Sales.SaleDate
            FROM Sales
            INNER JOIN Products
            ON Sales.ProductID = Products.ProductID
        `);
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  CREATE USER 'store_manager'@'localhost'
IDENTIFIED BY '123456';

GRANT SELECT, INSERT, UPDATE
ON store_db.*
TO 'store_manager'@'localhost';
}

module.exports = createTables;
