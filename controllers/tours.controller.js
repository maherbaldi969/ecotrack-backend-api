const pool = require('../config/db');
const apiResponse = require('../utils/apiResponse');
const path = require('path');
const fs = require('fs');

exports.getAllTours = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, title, description, location_point, duration, price
      FROM ec_tours
    `);
    return apiResponse.success(res, rows, 'Tours retrieved successfully');
  } catch (error) {
    return apiResponse.error(res, error, 'Failed to retrieve tours');
  }
};

exports.createTour = async (req, res) => {
  const { wp_post_id, title, description, location_point, duration, price, language, experience_years, disponibilite, guide_image } = req.body;
  const guide_id = req.user?.id || req.body.guide_id; // Récupère depuis auth ou body

  // Vérifier les champs requis
  if (!title || !description || !location_point || !duration || !price || !guide_id) {
    return apiResponse.error(res, null, 'All required fields (including guide_id) must be provided', 400);
  }

  const connection = await pool.getConnection(); // Démarre une transaction
  try {
    await connection.beginTransaction();

    // 1️⃣ Créer le tour
    const [tourResult] = await connection.query(`
      INSERT INTO ec_tours (wp_post_id, title, description, location_point, duration, price)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [wp_post_id || null, title, description, location_point, duration, price]);

    const tour_id = tourResult.insertId;

    // 2️⃣ Associer le guide au tour (dans ec_tour_guides)
    await connection.query(`
      INSERT INTO ec_tour_guides (tour_id, guide_id, language, experience_years, disponibilite, guide_image)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [tour_id, guide_id, language || null, experience_years || null, disponibilite || null, guide_image || null]);

    await connection.commit();

    const newTour = {
      id: tour_id,
      wp_post_id: wp_post_id || null,
      title,
      description,
      location_point,
      duration,
      price,
      guide_id
    };

    return apiResponse.success(res, newTour, 'Tour and guide link created successfully', 201);
  } catch (error) {
    await connection.rollback();
    console.error('Error creating tour and linking guide:', error);
    return apiResponse.error(res, error, 'Failed to create tour');
  } finally {
    connection.release();
  }
};


exports.getTourById = async (req, res) => {
  const tourId = req.params.id;
  console.log(`Fetching tour with id: ${tourId}`);

  try {
    const [rows] = await pool.query(`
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
    `, [tourId]);

    console.log('Query result:', rows);

    if (rows.length === 0) {
      return apiResponse.error(res, null, 'Tour not found', 404);
    }

    return apiResponse.success(res, rows[0], 'Tour retrieved successfully');
  } catch (error) {
    console.error('Error retrieving tour:', error);
    return apiResponse.error(res, error, 'Failed to retrieve tour');
  }
};


exports.getTourGuides = async (req, res) => {
  const tourId = req.params.id;
  try {
    const [rows] = await pool.query(`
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
    `, [tourId]);

    if (rows.length === 0) {
      return apiResponse.error(res, null, 'No guides found for this tour', 404);
    }

    return apiResponse.success(res, rows, 'Guides retrieved successfully');
  } catch (error) {
    console.error('Error retrieving tour guides:', error);
    return apiResponse.error(res, error, 'Failed to retrieve guides for tour');
  }
};

exports.filterTours = async (req, res) => {
  const { langue } = req.query;
  try {
    let query = `
      SELECT DISTINCT t.id, t.wp_post_id, t.title, t.description, t.location_point, t.duration, t.price, 
             p.post_title, p.post_content
      FROM ec_tours t
      LEFT JOIN wp_posts p ON t.wp_post_id = p.ID
      LEFT JOIN ec_tour_guides tg ON t.id = tg.tour_id
      WHERE p.post_type = 'tour' AND p.post_status = 'publish'
    `;
    const params = [];
    if (langue) {
      query += ' AND tg.language LIKE ?';
      params.push(`%${langue}%`);
    }
    const [rows] = await pool.query(query, params);
    return apiResponse.success(res, rows, 'Filtered tours retrieved successfully');
  } catch (error) {
    console.error('Error filtering tours:', error);
    return apiResponse.error(res, error, 'Failed to filter tours');
  }
};

// Mettre à jour un tour par ID
exports.updateTour = async (req, res) => {
  try {
    const { id } = req.params;
    const { wp_post_id, title, description, location_point, duration, price, guide_id, language, experience_years, disponibilite, guide_image } = req.body;
    
    // Vérifier si l'ID est valide
    if (!id) {
      return apiResponse.error(res, null, "ID du tour manquant", 400);
    }
    
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      // 1. Mettre à jour les informations du tour
      let tourUpdateFields = [];
      let tourParams = [];
      
      if (title !== undefined) {
        tourUpdateFields.push("title = ?");
        tourParams.push(title);
      }
      
      if (description !== undefined) {
        tourUpdateFields.push("description = ?");
        tourParams.push(description);
      }
      
      if (location_point !== undefined) {
        tourUpdateFields.push("location_point = ?");
        tourParams.push(location_point);
      }
      
      if (duration !== undefined) {
        tourUpdateFields.push("duration = ?");
        tourParams.push(duration);
      }
      
      if (price !== undefined) {
        tourUpdateFields.push("price = ?");
        tourParams.push(price);
      }
      
      if (wp_post_id !== undefined) {
        tourUpdateFields.push("wp_post_id = ?");
        tourParams.push(wp_post_id);
      }
      
      // Si des champs de tour sont à mettre à jour
      if (tourUpdateFields.length > 0) {
        tourParams.push(id);
        await connection.query(
          `UPDATE ec_tours SET ${tourUpdateFields.join(", ")} WHERE id = ?`,
          tourParams
        );
      }
      
      // 2. Mettre à jour les informations du guide si nécessaire
      if (guide_id || language || experience_years || disponibilite || guide_image) {
        // Vérifier si une relation guide-tour existe déjà
        const [guideRelation] = await connection.query(
          "SELECT * FROM ec_tour_guides WHERE tour_id = ?",
          [id]
        );
        
        if (guideRelation.length > 0) {
          // Mettre à jour la relation existante
          let guideUpdateFields = [];
          let guideParams = [];
          
          if (guide_id !== undefined) {
            guideUpdateFields.push("guide_id = ?");
            guideParams.push(guide_id);
          }
          
          if (language !== undefined) {
            guideUpdateFields.push("language = ?");
            guideParams.push(language);
          }
          
          if (experience_years !== undefined) {
            guideUpdateFields.push("experience_years = ?");
            guideParams.push(experience_years);
          }
          
          if (disponibilite !== undefined) {
            guideUpdateFields.push("disponibilite = ?");
            guideParams.push(disponibilite);
          }
          
          if (guide_image !== undefined) {
            guideUpdateFields.push("guide_image = ?");
            guideParams.push(guide_image);
          }
          
          if (guideUpdateFields.length > 0) {
            guideParams.push(id);
            await connection.query(
              `UPDATE ec_tour_guides SET ${guideUpdateFields.join(", ")} WHERE tour_id = ?`,
              guideParams
            );
          }
        } else if (guide_id) {
          // Créer une nouvelle relation guide-tour
          await connection.query(
            `INSERT INTO ec_tour_guides (tour_id, guide_id, language, experience_years, disponibilite, guide_image)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [id, guide_id, language || null, experience_years || null, disponibilite || null, guide_image || null]
          );
        }
      }
      
      await connection.commit();
      
      // Récupérer le tour mis à jour pour la réponse
      const [updatedTour] = await pool.query(
        `SELECT * FROM ec_tours WHERE id = ?`,
        [id]
      );
      
      if (updatedTour.length === 0) {
        return apiResponse.error(res, null, "Tour non trouvé après mise à jour", 404);
      }
      
      return apiResponse.success(res, updatedTour[0], "Tour mis à jour avec succès");
    } catch (error) {
      await connection.rollback();
      console.error("Erreur lors de la mise à jour du tour:", error);
      return apiResponse.error(res, error, "Erreur lors de la mise à jour du tour");
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour du tour:", error);
    return apiResponse.error(res, error, "Erreur serveur lors de la mise à jour du tour");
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
      await connection.query(
        "DELETE FROM ec_tour_guides WHERE tour_id = ?",
        [id]
      );
      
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
      await connection.query(
        "DELETE FROM ec_bookings WHERE tour_id = ?",
        [id]
      );
      
      // 4. Supprimer les évaluations associées
      await connection.query(
        "DELETE FROM ec_evaluations WHERE tour_id = ?",
        [id]
      );
      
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
          const imagePath = path.join(__dirname, '..', image.image_url);
          fs.unlink(imagePath, (err) => {
            if (err && err.code !== 'ENOENT') {
              console.error(`Erreur lors de la suppression du fichier image ${imagePath}:`, err);
            }
          });
        }
      }
      
      return apiResponse.success(res, null, "Tour supprimé avec succès");
    } catch (error) {
      await connection.rollback();
      console.error("Erreur lors de la suppression du tour:", error);
      return apiResponse.error(res, error, "Erreur lors de la suppression du tour");
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Erreur lors de la suppression du tour:", error);
    return apiResponse.error(res, error, "Erreur serveur lors de la suppression du tour");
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
    const [rows] = await pool.query(`
      SELECT t.*
      FROM ec_tours t
      JOIN ec_tour_guides tg ON t.id = tg.tour_id
      WHERE tg.guide_id = ?
    `, [guide_id]);
    
    return apiResponse.success(res, rows, "Tours récupérés avec succès");
  } catch (error) {
    console.error("Erreur lors de la récupération des tours par guide:", error);
    return apiResponse.error(res, error, "Erreur lors de la récupération des tours");
  }
};
