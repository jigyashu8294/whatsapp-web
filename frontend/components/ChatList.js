export default function ChatList({ conversations, onSelect }){
  return (
    <div className="w-80 border-r flex flex-col">
      <div className="p-4 font-bold border-b">WhatsApp Clone</div>
      <div className="flex-1 overflow-auto">
        {conversations.map(c => (
          <div key={c.wa_id} className="p-3 hover:bg-gray-100 cursor-pointer flex items-center" onClick={()=> onSelect(c)}>
            <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center mr-3">{(c.name||c.wa_id||'U').charAt(0).toUpperCase()}</div>
            <div className="flex-1">
              <div className="font-medium">{c.name || c.wa_id}</div>
              <div className="text-sm text-gray-600 truncate">{c.lastMessage}</div>
            </div>
            <div className="text-xs text-gray-500 ml-2">{c.lastTimestamp ? new Date(c.lastTimestamp).toLocaleTimeString() : ''}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
