/**
 * Script to process sample webhook JSON files and upsert messages/statuses.
 * Place sample payload JSON files into backend/sample_payloads/ and run:
 *   node scripts/process_payloads.js
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config();
const mongoose = require('mongoose');
const Message = require('../models/Message');

async function main(){
  if(!process.env.MONGODB_URI){
    console.error('MONGODB_URI not set in environment. Copy .env.example to .env and set it.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const dir = path.join(__dirname, '..', 'sample_payloads');
  if(!fs.existsSync(dir)){
    console.error('No sample_payloads directory found. Create backend/sample_payloads and add JSON files.');
    process.exit(1);
  }
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  for(const f of files){
    const p = path.join(dir, f);
    const raw = fs.readFileSync(p, 'utf8');
    let obj;
    try{ obj = JSON.parse(raw); } catch(e){ console.error('json parse', f, e); continue; }

    const entries = Array.isArray(obj) ? obj : [obj];
    for(const entry of entries){
      if(entry.messages){
        for(const m of entry.messages){
          const msgDoc = {
            msg_id: m.id || m.msg_id || m.message_id,
            meta_msg_id: m.meta_msg_id || null,
            wa_id: m.from || m.to || m.sender || 'unknown',
            from: m.from,
            to: m.to,
            direction: m.direction || 'inbound',
            body: (m.text && m.text.body) || m.body || (m.message && m.message.text) || '',
            timestamp: m.timestamp ? new Date(Number(m.timestamp)*1000) : new Date(),
            status: m.status || 'sent',
            name: (m.contacts && m.contacts[0] && m.contacts[0].profile && m.contacts[0].profile.name) || m.name || ''
          };
          await Message.updateOne({ $or: [{ msg_id: msgDoc.msg_id }, { meta_msg_id: msgDoc.meta_msg_id }] }, { $set: msgDoc }, { upsert: true });
        }
      }
      if(entry.statuses || entry.status){
        const statuses = entry.statuses || (entry.status ? [entry.status] : []);
        for(const s of statuses){
          const id = s.id || s.msg_id || s.message_id;
          const status = s.status || s.statuses;
          const q = id ? { $or: [{ msg_id: id }, { meta_msg_id: id }] } : null;
          if(q){
            await Message.updateOne(q, { $set: { status } });
          }
        }
      }
    }
  }
  console.log('done processing payloads');
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
