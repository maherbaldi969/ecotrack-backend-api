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
    console.log("=== FLUTTER REQUEST RECEIVED ===");
    console.log("Query params:", req.query);

    // REQUÊTE DE BASE
    let query = `
      SELECT DISTINCT 
        t.id, 
        t.wp_post_id, 
        t.title, 
        t.description, 
        t.location_point, 
        t.duration, 
        t.price 
      FROM ec_tours t
    `;

    const params = [];
    const conditions = [];
    let needsGuideJoin = false;

    // ========== VALIDATION ET FILTRES PRIX (1 à 2000$) ==========
    if (price) {
      const priceValue = parseFloat(price);
      if (priceValue >= 1 && priceValue <= 2000) {
        conditions.push("t.price = ?");
        params.push(priceValue);
        console.log(`Prix exact appliqué: ${priceValue}$`);
      }
    } else {
      // Prix minimum (utilise la valeur du frontend ou 1 par défaut)
      const minPriceValue = minPrice ? parseFloat(minPrice) : 1;
      if (minPriceValue >= 1 && minPriceValue <= 2000) {
        conditions.push("t.price >= ?");
        params.push(minPriceValue);
        console.log(`Prix minimum appliqué: ${minPriceValue}$`);
      }

      // Prix maximum (utilise la valeur du frontend ou 2000 par défaut)
      const maxPriceValue = maxPrice ? parseFloat(maxPrice) : 2000;
      if (maxPriceValue >= 1 && maxPriceValue <= 2000 && maxPriceValue >= minPriceValue) {
        conditions.push("t.price <= ?");
        params.push(maxPriceValue);
        console.log(`Prix maximum appliqué: ${maxPriceValue}$`);
      }
    }

    // ========== VALIDATION ET FILTRES DURÉE (1 à 24h) ==========
    if (duration) {
      const durationValue = parseInt(duration);
      if (durationValue >= 1 && durationValue <= 24) {
        conditions.push("t.duration = ?");
        params.push(durationValue);
        console.log(`Durée exacte appliquée: ${durationValue}h`);
      }
    } else {
      // Durée minimum (utilise la valeur du frontend ou 1 par défaut)
      const minDurationValue = minDuration ? parseInt(minDuration) : 1;
      if (minDurationValue >= 1 && minDurationValue <= 24) {
        conditions.push("t.duration >= ?");
        params.push(minDurationValue);
        console.log(`Durée minimum appliquée: ${minDurationValue}h`);
      }

      // Durée maximum (utilise la valeur du frontend ou 24 par défaut)
      const maxDurationValue = maxDuration ? parseInt(maxDuration) : 24;
      if (maxDurationValue >= 1 && maxDurationValue <= 24 && maxDurationValue >= minDurationValue) {
        conditions.push("t.duration <= ?");
        params.push(maxDurationValue);
        console.log(`Durée maximum appliquée: ${maxDurationValue}h`);
      }
    }

    // ========== FILTRE PAR LANGUE (avec JOIN conditionnel) ==========
    if (langue && langue.trim() !== '') {
      needsGuideJoin = true;
      query = `
        SELECT DISTINCT 
          t.id, 
          t.wp_post_id, 
          t.title, 
          t.description, 
          t.location_point, 
          t.duration, 
          t.price 
        FROM ec_tours t
        LEFT JOIN ec_tour_guides tg ON t.id = tg.tour_id
      `;
      conditions.push("tg.language LIKE ?");
      params.push(`%${langue.trim()}%`);
      console.log(`Filtre langue appliqué: ${langue}`);
    }

    // ========== CONTRAINTES DE BASE ==========
    conditions.push("t.price BETWEEN 1 AND 2000");
    conditions.push("t.duration BETWEEN 1 AND 24");
    conditions.push("t.price IS NOT NULL");
    conditions.push("t.duration IS NOT NULL");
    conditions.push("t.title IS NOT NULL");

    // Appliquer toutes les conditions
    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    // ========== TRI SÉCURISÉ ==========
    const validSortFields = ['price', 'duration', 'title'];
    const validSortOrders = ['ASC', 'DESC'];
    
    if (sortBy && validSortFields.includes(sortBy)) {
      const order = validSortOrders.includes(sortOrder.toUpperCase()) 
        ? sortOrder.toUpperCase() 
        : 'ASC';
      query += ` ORDER BY t.${sortBy} ${order}`;
      console.log(`Tri appliqué: ${sortBy} ${order}`);
    } else {
      query += " ORDER BY t.price ASC, t.duration ASC";
      console.log("Tri par défaut appliqué: prix puis durée croissants");
    }

    // Limitation des résultats pour de meilleures performances
    query += " LIMIT 100";

    console.log("=== QUERY EXECUTION ===");
    console.log("Final query:", query);
    console.log("Parameters:", params);

    // Exécution de la requête
    const [rows] = await pool.query(query, params);

    console.log("=== RESULTS SUMMARY ===");
    console.log("Results found:", rows.length);
    
    if (rows.length > 0) {
      const prices = rows.map(r => r.price);
      const durations = rows.map(r => r.duration);
      console.log("Price range in results:", {
        min: Math.min(...prices),
        max: Math.max(...prices)
      });
      console.log("Duration range in results:", {
        min: Math.min(...durations),
        max: Math.max(...durations)
      });
      console.log("Sample result:", {
        id: rows[0].id,
        title: rows[0].title,
        price: rows[0].price,
        duration: rows[0].duration,
        location: rows[0].location_point
      });
    }

    // ========== RÉPONSE FORMATÉE POUR FLUTTER ==========
    const responseData = {
      tours: rows.map(tour => ({
        id: tour.id,
        wp_post_id: tour.wp_post_id,
        title: tour.title || 'Titre non disponible',
        description: tour.description || 'Description non disponible',
        location_point: tour.location_point || 'Lieu non spécifié',
        duration: parseInt(tour.duration) || 0,
        price: parseFloat(tour.price) || 0.0
      })),
      filters: {
        appliedFilters: {
          langue: langue || null,
          priceFilter: {
            exact: price ? parseFloat(price) : null,
            min: minPrice ? parseFloat(minPrice) : 1,
            max: maxPrice ? parseFloat(maxPrice) : 2000
          },
          durationFilter: {
            exact: duration ? parseInt(duration) : null,
            min: minDuration ? parseInt(minDuration) : 1,
            max: maxDuration ? parseInt(maxDuration) : 24
          },
          sortBy: sortBy || 'default',
          sortOrder: sortOrder || 'ASC'
        },
        totalResults: rows.length,
        hasGuideFilter: needsGuideJoin,
        queryExecutionTime: new Date().toISOString()
      },
      constraints: {
        priceRange: "1-2000 DT",
        durationRange: "1-24 heures",
        maxResults: 100,
        supportedSortFields: ['price', 'duration', 'title'],
        supportedLanguages: ['français', 'english', 'arabe', 'allemand', 'espagnol']
      },
      message: rows.length === 0 
        ? "Aucun tour ne correspond à vos critères de recherche"
        : `${rows.length} tour(s) trouvé(s) selon vos critères`
    };

    // ========== RÉPONSE SUCCESS POUR FLUTTER ==========
    return res.status(200).json({
      success: true,
      data: responseData,
      message: "Tours filtrés récupérés avec succès",
      timestamp: new Date().toISOString(),
      requestParams: req.query
    });

  } catch (error) {
    console.error("=== ERROR IN FILTER TOURS ===");
    console.error("Error details:", error);
    console.error("Query that failed:", query);
    console.error("Parameters:", params);
    console.error("Request params:", req.query);
    
    // ========== RÉPONSE ERROR POUR FLUTTER ==========
    return res.status(500).json({
      success: false,
      data: null,
      message: "Erreur lors du filtrage des tours",
      error: {
        type: error.name || 'UnknownError',
        message: error.message || 'Erreur inconnue',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      timestamp: new Date().toISOString(),
      requestParams: req.query
    });
  }
};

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