import { useEffect, useState } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';

let socket;

export default function Home(){
  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(()=>{
    fetchConvos();
    socket = io(process.env.NEXT_PUBLIC_BACKEND || 'http://localhost:4000');
    socket.on('new_message', (m)=>{
      fetchConvos();
      setRefreshKey(k => k+1);
    });
    socket.on('status_update', ()=> setRefreshKey(k => k+1));
    return ()=> socket && socket.disconnect();
  }, []);

  async function fetchConvos(){
    try {
      const res = await axios.get((process.env.NEXT_PUBLIC_BACKEND || 'http://localhost:4000') + '/api/conversations');
      setConversations(res.data);
    } catch (err) {
      console.error('fetch convos err', err);
    }
  }

  return (
    <div className="h-screen flex">
      <ChatList conversations={conversations} onSelect={(c)=> setActive(c.wa_id)} />
      <ChatWindow key={refreshKey} wa_id={active} />
    </div>
  );
}
