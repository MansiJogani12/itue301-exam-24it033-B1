
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !date || !timeSlot || !visitType) {
    return res.status(400).json({
      message: "All appointment fields are required"
    });
  }

  if (!["in-person", "video"].includes(visitType)) {
    return res.status(400).json({
      message: "Invalid visit type"
    });
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({
      message: "Date must be in YYYY-MM-DD format"
    });
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return res.status(400).json({ message: "Invalid date" });
  }

  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(timeSlot)) {
    return res.status(400).json({ message: "Invalid time slot" });
  }

  if (parsedDate <= new Date(new Date().toISOString().slice(0, 10))) {
    return res.status(400).json({
      message: "Please select a future date"
    });
  }

  next();
};
