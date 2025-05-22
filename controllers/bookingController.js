const pool = require("../config/db");

// Book a tour
exports.reserverTour = async (req, res) => {
  const {
    user_id,
    tour_id,
    guide_id,
    booking_date,
    payment_status,
    nbr_participants,
    reservation_status,
  } = req.body;

  // Basic validation for required fields
  if (
    !user_id ||
    !tour_id ||
    !guide_id ||
    !booking_date ||
    !payment_status ||
    !reservation_status
  ) {
    return res.status(400).json({ error: "All fields are required." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO ec_bookings 
      (user_id, tour_id, guide_id, booking_date, payment_status, nbr_participants, reservation_status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        tour_id,
        guide_id,
        booking_date,
        payment_status,
        nbr_participants || null,
        reservation_status,
      ]
    );

    res.status(201).json({
      message: "Tour booked successfully",
      booking_id: result.insertId,
    });
  } catch (err) {
    res.status(500).json({ error: "Error booking tour", details: err.message });
  }
};

// Cancel a booking
exports.annulerReservation = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query("DELETE FROM ec_bookings WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Booking not found." });
    }

    res.json({ message: "Booking cancelled successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ error: "Error cancelling booking", details: err.message });
  }
};

// Get all bookings for a user
exports.getReservationsUtilisateur = async (req, res) => {
  const { user_id } = req.params;

  try {
    const [bookings] = await pool.query(
      `SELECT b.*, u.display_name AS guide_name, t.title AS tour_title
       FROM ec_bookings b
       JOIN wp_users u ON b.guide_id = u.ID
       JOIN ec_tours t ON b.tour_id = t.id
       WHERE b.user_id = ?`,
      [user_id]
    );

    res.json(bookings);
  } catch (err) {
    res
      .status(500)
      .json({ error: "Error retrieving bookings", details: err.message });
  }
};

// PUT /bookings/:id
exports.updateBooking = async (req, res) => {
  const { id } = req.params;
  const { booking_date, nbr_participants } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE ec_bookings
         SET booking_date    = ?,
             nbr_participants = ?
       WHERE id = ?`,
      [booking_date, nbr_participants, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Réservation introuvable" });
    }

    res.json({ message: "Réservation mise à jour avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur", details: err.message });
  }
};

exports.getReservations = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, u.display_name AS guide_name, t.title AS tour_title
       FROM ec_bookings b
       JOIN wp_users u ON b.guide_id = u.ID
       JOIN ec_tours t ON b.tour_id = t.id`
    );

    if (!bookings || bookings.length === 0) {
      return res.status(404).json({ message: "No reservations found" });
    }

    res.status(200).json(bookings);
  } catch (err) {
    console.error("Error retrieving bookings:", err);
    res.status(500).json({
      error: "Error retrieving bookings",
      details: err.message,
    });
  }
};

// ✅ Get all bookings for a specific guide
exports.getReservationsGuide = async (req, res) => {
  const { guide_id } = req.params;

  try {
    const [bookings] = await pool.query(
      `SELECT b.*, u.display_name AS user_name, t.title AS tour_title, t.price
       FROM ec_bookings b
       JOIN wp_users u ON b.user_id = u.ID
       JOIN ec_tours t ON b.tour_id = t.id
       WHERE b.guide_id = ?`,
      [guide_id]
    );

    res.status(200).json(bookings);
  } catch (err) {
    res
      .status(500)
      .json({ error: "Error retrieving guide bookings", details: err.message });
  }
};

// ✅ Update booking status (confirm or cancel)
exports.updateReservationStatus = async (req, res) => {
  const { id } = req.params;
  const { reservation_status } = req.body;

  if (!reservation_status) {
    return res.status(400).json({ error: "Status is required." });
  }

  try {
    const [result] = await pool.query(
      "UPDATE ec_bookings SET reservation_status = ? WHERE id = ?",
      [reservation_status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Booking not found." });
    }

    res
      .status(200)
      .json({ message: `Reservation ${reservation_status} successfully` });
  } catch (err) {
    res
      .status(500)
      .json({ error: "Error updating status", details: err.message });
  }
};