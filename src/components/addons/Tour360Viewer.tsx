import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Maximize2, Minimize2, Rotate3D } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface Tour360ViewerProps {
  tourData: Array<{
    panoramicImage: string;
    roomName: string;
    order: number;
  }>;
  className?: string;
}

export const Tour360Viewer = ({ tourData, className }: Tour360ViewerProps) => {
  const [currentRoomIndex, setCurrentRoomIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentRoom = tourData[currentRoomIndex];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  if (!tourData || tourData.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">No 360° tour available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <Card className="overflow-hidden">
        <div className="relative aspect-[16/9] bg-black">
          {/* Simple image viewer - in production, use a proper 360 viewer library */}
          <img
            src={currentRoom.panoramicImage}
            alt={currentRoom.roomName}
            className="w-full h-full object-contain"
          />

          {/* Controls overlay */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-background/90 backdrop-blur-sm rounded-lg p-2 border shadow-lg">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAutoRotate(!autoRotate)}
              title={autoRotate ? 'Stop rotation' : 'Auto rotate'}
            >
              <Rotate3D className={`h-4 w-4 ${autoRotate ? 'text-primary' : ''}`} />
            </Button>

            <div className="flex items-center gap-1 px-2">
              {tourData.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentRoomIndex(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentRoomIndex ? 'bg-primary' : 'bg-muted'
                  }`}
                  title={tourData[index].roomName}
                />
              ))}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Room name */}
          <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-sm rounded-lg px-3 py-1.5 border">
            <p className="text-sm font-medium text-foreground">{currentRoom.roomName}</p>
          </div>

          {/* Navigation arrows */}
          {tourData.length > 1 && (
            <>
              {currentRoomIndex > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/90 backdrop-blur-sm border"
                  onClick={() => setCurrentRoomIndex(prev => prev - 1)}
                >
                  ←
                </Button>
              )}
              {currentRoomIndex < tourData.length - 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/90 backdrop-blur-sm border"
                  onClick={() => setCurrentRoomIndex(prev => prev + 1)}
                >
                  →
                </Button>
              )}
            </>
          )}
        </div>
      </Card>
    </div>
  );
};
