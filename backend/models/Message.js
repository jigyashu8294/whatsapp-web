const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  msg_id: { type: String, index: true },
  meta_msg_id: { type: String, index: true },
  wa_id: String,
  from: String,
  to: String,
  direction: { type: String, enum: ['inbound','outbound'], default: 'inbound' },
  body: String,
  timestamp: { type: Date, default: Date.now },
  status: { type: String, enum: ['sent','delivered','read'], default: 'sent' },
  name: String
}, { timestamps: true });

module.exports = mongoose.model('Message', MessageSchema);
