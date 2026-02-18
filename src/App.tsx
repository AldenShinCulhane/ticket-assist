function App() {
  return (
    <div className="flex h-screen">
      {/* Chat pane */}
      <div className="flex-1 flex items-center justify-center border-r border-gray-200">
        <p className="text-gray-400">Chat pane</p>
      </div>
      {/* Ticket panel */}
      <div className="w-96 flex items-center justify-center">
        <p className="text-gray-400">Ticket panel</p>
      </div>
    </div>
  );
}

export default App;
