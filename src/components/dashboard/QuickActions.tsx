import { Card, CardContent } from "@/components/ui/card";
import { Plus, MessageSquare, BarChart3, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface QuickActionsProps {
  role: "agent" | "developer";
  messageCount?: number;
}

export const QuickActions = ({ role, messageCount = 0 }: QuickActionsProps) => {
  const navigate = useNavigate();

  const actions = [
    {
      title: role === 'agent' ? 'Add Property' : 'New Contract',
      description: role === 'agent' ? 'List new property' : 'Create new deal',
      icon: Plus,
      gradient: 'from-primary to-primary-dark',
      onClick: () => navigate(`/dashboard/${role}/add-property`)
    },
    {
      title: role === 'agent' ? 'Client Messages' : 'Messages',
      description: `${messageCount} conversations`,
      icon: MessageSquare,
      gradient: 'from-accent to-accent/80',
      onClick: () => navigate(`/dashboard/${role}/messages`)
    },
    {
      title: 'Analytics',
      description: 'Performance insights',
      icon: BarChart3,
      gradient: 'from-blue-500 to-blue-600',
      onClick: () => navigate(`/dashboard/${role}/analytics`)
    },
    {
      title: 'Upgrade Plan',
      description: 'Premium features',
      icon: Crown,
      gradient: 'from-purple-500 to-purple-600',
      onClick: () => navigate(`/dashboard/${role}/profile`)
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
      {actions.map((action, index) => (
        <Card 
          key={index}
          className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1"
          onClick={action.onClick}
        >
          <CardContent className={`p-6 text-center bg-gradient-to-br ${action.gradient} text-white`}>
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                <action.icon className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{action.title}</h3>
                <p className="text-white/80 text-sm">{action.description}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};