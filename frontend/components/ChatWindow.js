import { useEffect, useState, useRef } from 'react';
import axios from 'axios';

export default function ChatWindow({ wa_id }){
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const scroller = useRef();

  useEffect(()=>{
    if(wa_id) fetchMessages();
  }, [wa_id]);

  async function fetchMessages(){
    if(!wa_id) return;
    try {
      const res = await axios.get((process.env.NEXT_PUBLIC_BACKEND || 'http://localhost:4000') + `/api/conversations/${wa_id}/messages`);
      setMessages(res.data);
      setTimeout(()=> scroller.current && (scroller.current.scrollTop = scroller.current.scrollHeight), 100);
    } catch (err) {
      console.error('fetch messages', err);
    }
  }

  async function sendMessage(e){
    e.preventDefault();
    if(!text.trim()) return;
    try {
      await axios.post((process.env.NEXT_PUBLIC_BACKEND || 'http://localhost:4000') + `/api/conversations/${wa_id}/messages`, { body: text });
      setText('');
      fetchMessages();
    } catch (err) {
      console.error('send msg', err);
    }
  }

  if(!wa_id) return <div className="flex-1 flex items-center justify-center">Select a chat to start</div>;

  return (
    <div className="flex-1 flex flex-col">
      <div className="border-b p-4 flex items-center">
        <div className="w-10 h-10 rounded-full bg-gray-300 mr-3"></div>
        <div className="font-medium">{wa_id}</div>
      </div>
      <div className="flex-1 overflow-auto p-4" ref={scroller}>
        {messages.map(m => (
          <div key={m._id} className={`mb-3 max-w-xl ${m.direction === 'outbound' ? 'ml-auto bg-blue-100' : 'bg-white'} p-3 rounded-lg shadow-sm`}>
            <div>{m.body}</div>
            <div className="text-xs text-gray-500 mt-1">{new Date(m.timestamp).toLocaleString()} • {m.status}</div>
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage} className="p-4 border-t flex">
        <input value={text} onChange={e => setText(e.target.value)} className="flex-1 border rounded px-3 py-2 mr-2" placeholder="Type a message" />
        <button className="px-4 py-2 bg-green-600 text-white rounded">Send</button>
      </form>
    </div>
  );
}
