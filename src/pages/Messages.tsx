import { ChatDashboard } from '@/components/ChatDashboard';

const Messages = () => {
  return (
    <div className="h-full">
      <ChatDashboard 
        className="h-full"
        isMinimized={false}
        onMinimize={() => {}}
        onClose={() => {}}
      />
    </div>
  );
};

export default Messages;