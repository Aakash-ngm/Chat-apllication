import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MessageCircle, Users, Zap } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-12">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-lg bg-primary flex items-center justify-center">
              <MessageCircle className="h-10 w-10 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-4xl font-semibold text-foreground">
            Welcome to ChatApp
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Connect instantly with friends and colleagues through real-time messaging.
            Clean, minimal interface with typing indicators and online status.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6 space-y-3 hover-elevate">
            <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-medium text-foreground">Real-time Messaging</h3>
            <p className="text-sm text-muted-foreground">
              Instant message delivery with WebSocket technology. See messages appear as they're sent.
            </p>
          </Card>

          <Card className="p-6 space-y-3 hover-elevate">
            <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-medium text-foreground">Online Status</h3>
            <p className="text-sm text-muted-foreground">
              See who's online and available to chat. Get notified when users join or leave.
            </p>
          </Card>

          <Card className="p-6 space-y-3 hover-elevate">
            <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
              <MessageCircle className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-medium text-foreground">Typing Indicators</h3>
            <p className="text-sm text-muted-foreground">
              Know when others are composing messages. Subtle, non-intrusive notifications.
            </p>
          </Card>
        </div>

        <div className="flex justify-center">
          <Card className="p-8 max-w-md w-full space-y-6">
            <div className="space-y-2 text-center">
              <h2 className="text-2xl font-semibold text-foreground">
                Get Started
              </h2>
              <p className="text-sm text-muted-foreground">
                Sign in to start chatting with your team
              </p>
            </div>

            <Button
              onClick={handleLogin}
              className="w-full"
              size="lg"
              data-testid="button-login"
            >
              Sign In
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Secure authentication powered by OpenID Connect
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
