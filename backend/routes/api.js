const express = require('express');
const Message = require('../models/Message');

module.exports = function(io){
  const router = express.Router();

  // list conversations grouped by wa_id with last message
  router.get('/conversations', async (req, res) => {
    try {
      const agg = await Message.aggregate([
        { $sort: { timestamp: -1 } },
        { $group: {
            _id: '$wa_id',
            lastMessage: { $first: '$body' },
            lastStatus: { $first: '$status' },
            lastTimestamp: { $first: '$timestamp' },
            name: { $first: '$name' }
        }},
        { $project: { wa_id: '$_id', lastMessage:1, lastStatus:1, lastTimestamp:1, name:1 } },
        { $sort: { lastTimestamp: -1 } }
      ]);
      res.json(agg);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'server error' });
    }
  });

  // messages for a conversation
  router.get('/conversations/:wa_id/messages', async (req, res) => {
    try {
      const wa_id = req.params.wa_id;
      const msgs = await Message.find({ wa_id }).sort({ timestamp: 1 }).limit(2000);
      res.json(msgs);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'server error' });
    }
  });

  // create new outgoing message (demo send)
  router.post('/conversations/:wa_id/messages', async (req, res) => {
    try {
      const wa_id = req.params.wa_id;
      const { body, from='me', to } = req.body;
      const msg = new Message({ wa_id, from, to: to || wa_id, direction: 'outbound', body, status: 'sent', timestamp: new Date() });
      await msg.save();
      io.emit('new_message', msg);
      res.json(msg);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'server error' });
    }
  });

  // webhook endpoint to receive raw payloads (optional)
  router.post('/webhook', async (req, res) => {
    // This endpoint accepts webhook payloads in the same shape as the sample files.
    // For large-scale production, validate signatures and security.
    const payload = req.body;
    // Basic handling: if payload has messages or statuses arrays, upsert them.
    try {
      if (payload.messages) {
        for (const m of payload.messages) {
          const msgDoc = {
            msg_id: m.id || m.msg_id || m.message_id,
            meta_msg_id: m.meta_msg_id || null,
            wa_id: m.from || m.to || m.sender,
            from: m.from,
            to: m.to,
            direction: m.direction || (m.from && m.from.includes('your_business') ? 'outbound' : 'inbound'),
            body: m.text?.body || m.body || (m.message?.text) || JSON.stringify(m),
            timestamp: m.timestamp ? new Date(Number(m.timestamp)*1000) : new Date(),
            status: m.status || 'sent',
            name: m.name || ''
          };
          await Message.updateOne({ $or: [{ msg_id: msgDoc.msg_id }, { meta_msg_id: msgDoc.meta_msg_id }] }, { $set: msgDoc }, { upsert: true });
          io.emit('new_message', msgDoc);
        }
      }
      if (payload.statuses) {
        for (const s of payload.statuses) {
          const id = s.id || s.msg_id || s.message_id;
          const status = s.status || s.statuses;
          const q = id ? { $or: [{ msg_id: id }, { meta_msg_id: id }] } : null;
          if (q) {
            await Message.updateOne(q, { $set: { status } });
            io.emit('status_update', { id, status });
          }
        }
      }
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'processing_error' });
    }
  });

  return router;
};
