const mongoose = require("mongoose");

const businessSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  legacy: { type: Boolean, default: false },
}, { timestamps: true });

businessSchema.index({ legacy: 1 }, { unique: true, partialFilterExpression: { legacy: true } });

module.exports = mongoose.model("Business", businessSchema);
