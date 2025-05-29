const pool = require("../config/db");
const apiResponse = require("../utils/apiResponse");
const path = require("path");
const fs = require("fs");

exports.getAllTours = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, title, description, location_point, duration, price
      FROM ec_tours
    `);
    return apiResponse.success(res, rows, "Tours retrieved successfully");
  } catch (error) {
    return apiResponse.error(res, error, "Failed to retrieve tours");
  }
};


exports.createTour = async (req, res) => {
  const { title, description, location_point, duration, price } = req.body;
  const guide_id = req.user?.id || req.body.guide_id;

  // Validate required fields
  if (
    !title ||
    !description ||
    !location_point ||
    !duration ||
    !price ||
    !guide_id
  ) {
    return apiResponse.error(res, null, "Champs obligatoires manquants", 400);
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 🚫 Check if a tour with the same title, location_point, and guide already exists
    const [existingTour] = await connection.query(
      `
      SELECT t.id
      FROM ec_tours t
      JOIN ec_tour_guides tg ON t.id = tg.tour_id
      WHERE t.title = ? AND t.location_point = ? AND tg.guide_id = ?
      `,
      [title, location_point, guide_id]
    );

    if (existingTour.length > 0) {
      await connection.rollback();
      return apiResponse.error(res, null, "La tournée existe déjà", 409);
    }

    // 1. Create the tour
    const [tourResult] = await connection.query(
      `
      INSERT INTO ec_tours (title, description, location_point, duration, price)
      VALUES (?, ?, ?, ?, ?)
    `,
      [title, description, location_point, duration, price]
    );

    const tour_id = tourResult.insertId;

    // 2. Link guide to tour
    await connection.query(
      `
      INSERT INTO ec_tour_guides (tour_id, guide_id)
      VALUES (?, ?)
    `,
      [tour_id, guide_id]
    );

    await connection.commit();

    const newTour = {
      id: tour_id,
      title,
      description,
      location_point,
      duration,
      price,
      guide_id,
    };

    return apiResponse.success(res, newTour, "Tour créé avec succès", 201);
  } catch (error) {
    await connection.rollback();
    console.error("Erreur lors de la création du tour :", error);
    return apiResponse.error(res, error, "Échec de la création du tour");
  } finally {
    connection.release();
  }
};

exports.getTourById = async (req, res) => {
  const tourId = req.params.id;
  console.log(`Fetching tour with id: ${tourId}`);

  try {
    const [rows] = await pool.query(
      `
      SELECT 
        t.id,
        t.wp_post_id,
        t.title,
        t.description,
        t.location_point,
        t.duration,
        t.price,
        p.post_title,
        p.post_content
      FROM ec_tours t
      LEFT JOIN wp_posts p ON t.wp_post_id = p.ID
      WHERE t.id = ?
    `,
      [tourId]
    );

    console.log("Query result:", rows);

    if (rows.length === 0) {
      return apiResponse.error(res, null, "Tour not found", 404);
    }

    return apiResponse.success(res, rows[0], "Tour retrieved successfully");
  } catch (error) {
    console.error("Error retrieving tour:", error);
    return apiResponse.error(res, error, "Failed to retrieve tour");
  }
};

exports.getTourGuides = async (req, res) => {
  const tourId = req.params.id;
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        u.ID AS guide_id, 
        u.display_name, 
        u.user_email,
        tg.language,
        tg.experience_years,
        tg.disponibilite,
        tg.guide_image
      FROM ec_tour_guides tg
      JOIN wp_users u ON tg.guide_id = u.ID
      WHERE tg.tour_id = ?
    `,
      [tourId]
    );

    if (rows.length === 0) {
      return apiResponse.error(res, null, "No guides found for this tour", 404);
    }

    return apiResponse.success(res, rows, "Guides retrieved successfully");
  } catch (error) {
    console.error("Error retrieving tour guides:", error);
    return apiResponse.error(res, error, "Failed to retrieve guides for tour");
  }
};

// Update tour with image uploads
exports.updateTour = async (req, res) => {
  const tour_id = req.params.id;
  const { title, description, location_point, duration, price, guide_id } = req.body;
  const files = req.files; // Added: Access uploaded files

  if (!tour_id) {
    return apiResponse.error(res, null, "Tour ID is required", 400);
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Update tour details
    await connection.query(
      `UPDATE ec_tours 
       SET title = ?, description = ?, location_point = ?, duration = ?, price = ?
       WHERE id = ?`,
      [title, description, location_point, duration, price, tour_id]
    );

    // 2. Update guide (if needed)
    if (guide_id) {
      await connection.query(
        `UPDATE ec_tour_guides SET guide_id = ? WHERE tour_id = ?`,
        [guide_id, tour_id]
      );
    }

    // 3. Handle new image uploads
    if (files && files.length > 0) {
      // Delete existing images if required (optional)
      // await connection.query(`DELETE FROM ec_project_images WHERE tour_id = ?`, [tour_id]);

      // Insert new images
      for (const file of files) {
        const imageUrl = `/uploads/tour/${file.filename}`;
        await connection.query(
          `INSERT INTO ec_project_images (tour_id, image_url) VALUES (?, ?)`,
          [tour_id, imageUrl]
        );
      }
    }

    await connection.commit();

    // Fetch updated tour data with images
    const [tour] = await connection.query(
      `SELECT * FROM ec_tours WHERE id = ?`, [tour_id]
    );
    const [images] = await connection.query(
      `SELECT image_url FROM ec_project_images WHERE tour_id = ?`, [tour_id]
    );

    return apiResponse.success(
      res,
      { ...tour[0], images },
      "Tour updated successfully",
      200
    );
  } catch (error) {
    await connection.rollback();
    console.error("Error updating tour:", error);
    return apiResponse.error(res, error, "Failed to update tour");
  } finally {
    connection.release();
  }
};

exports.filterTours = async (req, res) => {
  const { 
    langue, 
    duration, 
    price, 
    minPrice, 
    maxPrice, 
    minDuration, 
    maxDuration,
    sortBy,
    sortOrder = 'ASC'
  } = req.query;
  
  try {
    // REQUÊTE SIMPLIFIÉE - Commence par la table principale seulement
    let query = `
      SELECT DISTINCT t.id, t.wp_post_id, t.title, t.description, t.location_point, t.duration, t.price
      FROM ec_tours t
      WHERE 1=1
    `;
    
    const params = [];
    const conditions = [];

    // ========== FILTRES PRIX ==========
    if (price) {
      conditions.push("t.price = ?");
      params.push(parseFloat(price));
    } else {
      if (minPrice) {
        conditions.push("t.price >= ?");
        params.push(parseFloat(minPrice));
      }
      
      if (maxPrice) {
        conditions.push("t.price <= ?");
        params.push(parseFloat(maxPrice));
      }
    }

    // ========== FILTRES DURÉE ==========
    if (duration) {
      conditions.push("t.duration = ?");
      params.push(parseInt(duration));
    } else {
      if (minDuration) {
        conditions.push("t.duration >= ?");
        params.push(parseInt(minDuration));
      }
      
      if (maxDuration) {
        conditions.push("t.duration <= ?");
        params.push(parseInt(maxDuration));
      }
    }

    // ========== FILTRE PAR LANGUE (avec JOIN conditionnel) ==========
    if (langue) {
      // Ajouter le JOIN seulement si nécessaire
      query = `
        SELECT DISTINCT t.id, t.wp_post_id, t.title, t.description, t.location_point, t.duration, t.price
        FROM ec_tours t
        LEFT JOIN ec_tour_guides tg ON t.id = tg.tour_id
        WHERE 1=1
      `;
      conditions.push("tg.language LIKE ?");
      params.push(`%${langue}%`);
    }

    // Appliquer les conditions
    if (conditions.length > 0) {
      query += " AND " + conditions.join(" AND ");
    }

    // ========== TRI ==========
    const validSortFields = ['price', 'duration', 'title'];
    const validSortOrders = ['ASC', 'DESC'];
    
    if (sortBy && validSortFields.includes(sortBy)) {
      const order = validSortOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'ASC';
      query += ` ORDER BY t.${sortBy} ${order}`;
    } else {
      query += " ORDER BY t.price ASC, t.duration ASC";
    }

    console.log("=== DEBUG INFO ===");
    console.log("Query:", query);
    console.log("Params:", params);
    console.log("Request query params:", req.query);

    const [rows] = await pool.query(query, params);
    
    console.log("Results found:", rows.length);
    if (rows.length > 0) {
      console.log("First result:", rows[0]);
    }

    // Informations sur les filtres appliqués
    const appliedFilters = {
      langue: langue || null,
      duration: duration || null,
      minDuration: minDuration || null,
      maxDuration: maxDuration || null,
      price: price || null,
      minPrice: minPrice || null,
      maxPrice: maxPrice || null,
      sortBy: sortBy || 'default',
      sortOrder: sortOrder || 'ASC',
      totalResults: rows.length
    };
    
    return apiResponse.success(
      res,
      {
        tours: rows,
        filters: appliedFilters,
        message: `${rows.length} tours found with applied filters`
      },
      "Filtered tours retrieved successfully"
    );
    
  } catch (error) {
    console.error("Error filtering tours:", error);
    return apiResponse.error(res, error, "Failed to filter tours");
  }
};

// ========================================
// FONCTION DE TEST SIMPLE (pour débugger)
// ========================================
exports.testToursData = async (req, res) => {
  try {
    // Test 1: Tous les tours
    const [allTours] = await pool.query("SELECT * FROM ec_tours LIMIT 5");
    console.log("All tours sample:", allTours);

    // Test 2: Tours avec prix 36
    const [priceTest] = await pool.query("SELECT * FROM ec_tours WHERE price = 36");
    console.log("Tours with price 36:", priceTest);

    // Test 3: Vérifier les types de données
    const [dataTypes] = await pool.query("DESCRIBE ec_tours");
    console.log("Table structure:", dataTypes);

    return apiResponse.success(res, {
      allTours: allTours,
      priceTest: priceTest,
      tableStructure: dataTypes
    }, "Test data retrieved");

  } catch (error) {
    console.error("Test error:", error);
    return apiResponse.error(res, error, "Test failed");
  }
};
exports.getToursByGuide = async (req, res) => {
  const guide_id = req.user?.id || req.params.guide_id;

  if (!guide_id) {
    return apiResponse.error(res, null, "Guide ID is required", 400);
  }

  const connection = await pool.getConnection();
  try {
    const [tours] = await connection.query(
      `
      SELECT 
        t.id,
        t.title,
        t.description,
        t.location_point,
        t.duration,
        t.price
      FROM ec_tours t
      INNER JOIN ec_tour_guides tg ON t.id = tg.tour_id
      WHERE tg.guide_id = ?
      `,
      [guide_id]
    );

    if (tours.length === 0) {
      return apiResponse.success(res, [], "No tours found for this guide");
    }

    return apiResponse.success(res, tours, "Tours retrieved successfully");
  } catch (error) {
    console.error("Error fetching tours:", error);
    return apiResponse.error(res, error, "Failed to retrieve tours");
  } finally {
    connection.release();
  }
};


// Supprimer un tour par ID
exports.deleteTour = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier si l'ID est valide
    if (!id) {
      return apiResponse.error(res, null, "ID du tour manquant", 400);
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Supprimer les relations guide-tour
      await connection.query("DELETE FROM ec_tour_guides WHERE tour_id = ?", [
        id,
      ]);

      // 2. Supprimer les images du tour
      const [images] = await connection.query(
        "SELECT image_url FROM ec_project_images WHERE tour_id = ?",
        [id]
      );

      await connection.query(
        "DELETE FROM ec_project_images WHERE tour_id = ?",
        [id]
      );

      // 3. Supprimer les réservations associées
      await connection.query("DELETE FROM ec_bookings WHERE tour_id = ?", [id]);

      // 5. Supprimer le tour lui-même
      const [result] = await connection.query(
        "DELETE FROM ec_tours WHERE id = ?",
        [id]
      );

      await connection.commit();

      // Vérifier si un tour a été supprimé
      if (result.affectedRows === 0) {
        return apiResponse.error(res, null, "Tour non trouvé", 404);
      }

      // Supprimer les fichiers d'images physiques si nécessaire
      for (const image of images) {
        if (image.image_url) {
          const imagePath = path.join(__dirname, "..", image.image_url);
          fs.unlink(imagePath, (err) => {
            if (err && err.code !== "ENOENT") {
              console.error(
                `Erreur lors de la suppression du fichier image ${imagePath}:`,
                err
              );
            }
          });
        }
      }

      return apiResponse.success(res, null, "Tour supprimé avec succès");
    } catch (error) {
      await connection.rollback();
      console.error("Erreur lors de la suppression du tour:", error);
      return apiResponse.error(
        res,
        error,
        "Erreur lors de la suppression du tour"
      );
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Erreur lors de la suppression du tour:", error);
    return apiResponse.error(
      res,
      error,
      "Erreur serveur lors de la suppression du tour"
    );
  }
};

// Récupérer les tours par guide
exports.getToursByGuide = async (req, res) => {
  try {
    const { guide_id } = req.params;

    // Vérifier si l'ID du guide est valide
    if (!guide_id) {
      return apiResponse.error(res, null, "ID du guide manquant", 400);
    }

    // Récupérer tous les tours associés à ce guide
    const [rows] = await pool.query(
      `
      SELECT t.*
      FROM ec_tours t
      JOIN ec_tour_guides tg ON t.id = tg.tour_id
      WHERE tg.guide_id = ?
    `,
      [guide_id]
    );

    return apiResponse.success(res, rows, "Tours récupérés avec succès");
  } catch (error) {
    console.error("Erreur lors de la récupération des tours par guide:", error);
    return apiResponse.error(
      res,
      error,
      "Erreur lors de la récupération des tours"
    );
  }
};